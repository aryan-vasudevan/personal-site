import express from 'express';
import cors from 'cors';
import path from 'path';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { driveEnabled, getSection, sendImage } from './drive.js';
import { spotifyEnabled, getRandomTrackId } from './spotify.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

// Load site content from JSON. Asset fields hold bare filenames that live in
// public/ and are expanded to absolute URLs at serve time.
const content = JSON.parse(
    readFileSync(path.join(__dirname, 'data', 'content.json'), 'utf-8')
);

const asset = (file) => `${BASE_URL}/static/${file}`;

const profile = {
    ...content.profile,
    photo: asset(content.profile.photo),
    resume: asset(content.profile.resume),
};

// Project preview images live in public/projects/; full URLs pass through.
const projects = (content.projects || []).map((p) => ({
    ...p,
    image: p.image && !/^https?:/.test(p.image) ? asset(`projects/${p.image}`) : p.image,
}));

app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use('/static', express.static(path.join(__dirname, 'public')));

// API routes
app.get('/api/profile', (req, res) => {
    res.json(profile);
});

app.get('/api/photos', async (req, res) => {
    res.json(driveEnabled ? await getSection('photos', BASE_URL) : []);
});

// A random song from the playlist on every request, falling back to the
// songs listed in content.json until Spotify is configured or if it fails.
app.get('/api/song', async (req, res) => {
    const fallback = content.spotifyFallback;
    const id = (spotifyEnabled && await getRandomTrackId())
        || fallback[Math.floor(Math.random() * fallback.length)];
    res.set('Cache-Control', 'no-store');
    res.json({ id });
});

app.get('/api/projects', (req, res) => {
    res.json(projects);
});

app.get('/api/art', async (req, res) => {
    res.json(driveEnabled ? await getSection('art', BASE_URL) : []);
});

app.get('/api/image/:id', (req, res) => {
    if (!driveEnabled) return res.sendStatus(404);
    sendImage(req, res).catch((err) => {
        console.error('Image proxy failed:', err.message);
        res.sendStatus(502);
    });
});

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../client/dist')));

    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../client/dist/index.html'));
    });
}

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
