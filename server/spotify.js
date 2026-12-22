// Picks a random song from a public Spotify playlist for the player on the
// site. Uses app credentials (no user login), and caches the playlist so
// visitors never wait on the Spotify API.

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const PLAYLIST_ID = process.env.SPOTIFY_PLAYLIST_ID;
const CACHE_MS = 60 * 60 * 1000;

export const spotifyEnabled = Boolean(CLIENT_ID && CLIENT_SECRET && PLAYLIST_ID);

let token = { value: null, expiresAt: 0 };
let cache = { at: 0, trackIds: [] };
let refreshing = null;

async function getToken() {
    if (Date.now() < token.expiresAt) return token.value;

    const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
            Authorization: `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials',
    });
    if (!res.ok) {
        throw new Error(`Spotify token ${res.status}: ${await res.text()}`);
    }
    const data = await res.json();
    // Renew a minute early so a token never expires mid-request.
    token = { value: data.access_token, expiresAt: Date.now() + (data.expires_in - 60) * 1000 };
    return token.value;
}

async function fetchPlaylist() {
    const auth = { Authorization: `Bearer ${await getToken()}` };
    const trackIds = [];

    let url = `https://api.spotify.com/v1/playlists/${PLAYLIST_ID}/items?limit=100`;
    while (url) {
        const res = await fetch(url, { headers: auth });
        if (!res.ok) {
            throw new Error(`Spotify playlist ${res.status}: ${await res.text()}`);
        }
        const data = await res.json();
        for (const { item } of data.items) {
            // Skip removed songs, local files and podcast episodes.
            if (item?.id && item.type === 'track' && !item.is_local) {
                trackIds.push(item.id);
            }
        }
        url = data.next;
    }
    return trackIds;
}

function ensureFresh() {
    if (Date.now() - cache.at < CACHE_MS) return;
    // Share one in-flight refresh between concurrent requests, and keep
    // serving the last good playlist if Spotify is unreachable.
    refreshing ??= fetchPlaylist()
        .then((trackIds) => {
            if (!trackIds.length) throw new Error('playlist is empty');
            cache = { at: Date.now(), trackIds };
        })
        .catch((err) => {
            console.error('Spotify refresh failed:', err.message);
            cache.at = Date.now() - CACHE_MS + 60 * 1000; // retry in a minute
        })
        .finally(() => { refreshing = null; });
    return refreshing;
}

// Load the playlist at startup so the first visitor doesn't wait for it.
if (spotifyEnabled) ensureFresh();

export async function getRandomTrackId() {
    // Once a playlist is cached, refresh it in the background instead of
    // making a visitor wait; only the very first load is awaited.
    const pending = ensureFresh();
    if (!cache.trackIds.length) await pending;
    const { trackIds } = cache;
    return trackIds.length ? trackIds[Math.floor(Math.random() * trackIds.length)] : null;
}
