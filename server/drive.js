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

let cache = { at: 0, sections: {}, thumbs: new Map() };
let refreshing = null;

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
    for (const folder of folders) {
        const images = await driveList(
            `'${folder.id}' in parents and mimeType contains 'image/' and trashed = false`,
            'id, name, thumbnailLink'
        );
        images.sort((a, b) => byName.compare(a.name, b.name));
        sections[folder.name.toLowerCase()] = images.map((img) => img.id);
        images.forEach((img) => thumbs.set(img.id, img.thumbnailLink));
    }

    cache = { at: Date.now(), sections, thumbs };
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

export async function getSection(name, baseUrl) {
    await ensureFresh();
    return (cache.sections[name] || []).map((id) => ({
        src: `${baseUrl}/api/image/${id}?size=thumb`,
        full: `${baseUrl}/api/image/${id}?size=full`,
    }));
}

export async function sendImage(req, res) {
    await ensureFresh();

    // Only proxy files from the listing, so this can't fetch arbitrary Drive files.
    const { id } = req.params;
    if (!cache.thumbs.has(id)) {
        return res.sendStatus(404);
    }

    const px = SIZES[req.query.size] || SIZES.full;
    const link = cache.thumbs.get(id);
    // "-rj" makes Google re-encode as JPEG, so large PNGs don't come through as-is.
    const url = link
        ? link.replace(/=s\d+$/, `=s${px}-rj`)
        : `https://drive.google.com/thumbnail?id=${id}&sz=s${px}`;

    const upstream = await fetch(url);
    if (!upstream.ok) {
        return res.sendStatus(502);
    }

    res.set('Content-Type', upstream.headers.get('content-type') || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(Buffer.from(await upstream.arrayBuffer()));
}
