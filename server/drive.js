// Lists the site's photos from a public Google Drive folder. The root folder
// (DRIVE_FOLDER_ID) holds one subfolder per section, e.g. gallery/ and art/.
// Listings are cached so visitors never wait on the Drive API, and images are
// served through /api/image so the browser gets resized JPEGs (including from
// iPhone HEIC uploads) instead of hotlinking Drive.

const API_KEY = process.env.GOOGLE_API_KEY;
const ROOT_FOLDER = process.env.DRIVE_FOLDER_ID;
const CACHE_MS = 10 * 60 * 1000;

const SIZES = { thumb: 600, full: 2000 };

// Natural sort, so "2.jpg" comes before "10.jpg".
const byName = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export const driveEnabled = Boolean(API_KEY && ROOT_FOLDER);

let cache = { at: 0, sections: {}, thumbs: new Map(), versions: new Map() };
let refreshing = null;

// Resized images kept in memory so visitors don't wait on Google. Keyed by
// file version, so a photo replaced in Drive is fetched fresh. A Map keeps
// insertion order, so the oldest images are dropped first past the cap.
const IMAGE_CACHE_BYTES = 200 * 1024 * 1024;
const images = new Map();
const loading = new Map();
let imageBytes = 0;

async function driveList(query, fields) {
    const files = [];
    let pageToken;
    do {
        const params = new URLSearchParams({
            q: query,
            fields: `nextPageToken, files(${fields})`,
            pageSize: '1000',
            key: API_KEY,
        });
        if (pageToken) params.set('pageToken', pageToken);

        const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`);
        if (!res.ok) {
            throw new Error(`Drive API ${res.status}: ${await res.text()}`);
        }
        const data = await res.json();
        files.push(...data.files);
        pageToken = data.nextPageToken;
    } while (pageToken);
    return files;
}

async function refresh() {
    const folders = await driveList(
        `'${ROOT_FOLDER}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
        'id, name'
    );

    const sections = {};
    const thumbs = new Map();
    const versions = new Map();
    for (const folder of folders) {
        const files = await driveList(
            `'${folder.id}' in parents and mimeType contains 'image/' and trashed = false`,
            'id, name, thumbnailLink, modifiedTime'
        );
        files.sort((a, b) => byName.compare(a.name, b.name));
        sections[folder.name.toLowerCase()] = files.map((file) => file.id);
        files.forEach((file) => {
            thumbs.set(file.id, file.thumbnailLink);
            versions.set(file.id, Date.parse(file.modifiedTime));
        });
    }

    cache = { at: Date.now(), sections, thumbs, versions };
    warmThumbnails();
}

async function ensureFresh() {
    if (Date.now() - cache.at < CACHE_MS) return;
    // Share one in-flight refresh between concurrent requests, and keep
    // serving the last good listing if Drive is unreachable.
    refreshing ??= refresh()
        .catch((err) => console.error('Drive refresh failed:', err.message))
        .finally(() => { refreshing = null; });
    await refreshing;
}

function loadImage(id, size) {
    const key = `${id}:${cache.versions.get(id)}:${size}`;
    if (images.has(key)) return Promise.resolve(images.get(key));
    if (loading.has(key)) return loading.get(key);

    const link = cache.thumbs.get(id);
    const px = SIZES[size];
    // "-rj" makes Google re-encode as JPEG, so large PNGs don't come through as-is.
    const url = link
        ? link.replace(/=s\d+$/, `=s${px}-rj`)
        : `https://drive.google.com/thumbnail?id=${id}&sz=s${px}`;

    const promise = fetch(url)
        .then(async (upstream) => {
            if (!upstream.ok) throw new Error(`Drive image ${upstream.status}`);
            const image = {
                type: upstream.headers.get('content-type') || 'image/jpeg',
                body: Buffer.from(await upstream.arrayBuffer()),
            };
            images.set(key, image);
            imageBytes += image.body.length;
            for (const [oldKey, old] of images) {
                if (imageBytes <= IMAGE_CACHE_BYTES) break;
                images.delete(oldKey);
                imageBytes -= old.body.length;
            }
            return image;
        })
        .finally(() => loading.delete(key));
    loading.set(key, promise);
    return promise;
}

// Fetch every thumbnail after each listing refresh, a few at a time, so even
// the first visitor gets them from memory.
async function warmThumbnails() {
    const queue = Object.values(cache.sections).flat();
    const worker = async () => {
        while (queue.length) {
            await loadImage(queue.shift(), 'thumb').catch(() => {});
        }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
}

export async function getSection(name, baseUrl) {
    await ensureFresh();
    // The version in the URL makes browsers refetch a photo replaced in Drive.
    return (cache.sections[name] || []).map((id) => {
        const v = cache.versions.get(id);
        return {
            src: `${baseUrl}/api/image/${id}?size=thumb&v=${v}`,
            full: `${baseUrl}/api/image/${id}?size=full&v=${v}`,
        };
    });
}

export async function sendImage(req, res) {
    await ensureFresh();

    // Only proxy files from the listing, so this can't fetch arbitrary Drive files.
    const { id } = req.params;
    if (!cache.thumbs.has(id)) {
        return res.sendStatus(404);
    }

    const image = await loadImage(id, SIZES[req.query.size] ? req.query.size : 'full');
    res.set('Content-Type', image.type);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(image.body);
}
