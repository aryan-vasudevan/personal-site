import { useState, useEffect } from 'react';
import Hero from './components/Hero';
import Projects from './components/Projects';
import './App.css';

const SOCIAL_PATHS = {
    github: 'M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z',
    instagram: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z',
    spotify: 'M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z',
    linkedin: 'M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z',
    email: 'M0 3v18h24v-18h-24zm6.623 7.929l-4.623 5.712v-9.458l4.623 3.746zm-4.141-5.929h19.035l-9.517 7.713-9.518-7.713zm5.694 7.188l3.824 3.099 3.83-3.104 5.612 6.817h-18.779l5.513-6.812zm9.208-1.264l4.616-3.741v9.348l-4.616-5.607z',
};

function SocialIcon({ name, href }) {
    const external = !href.startsWith('mailto:');

    return (
        <a
            href={href}
            className="social-icon"
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d={SOCIAL_PATHS[name]} />
            </svg>
        </a>
    );
}

const TAG_ICONS = {
    arrow: (
        <>
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
        </>
    ),
};

function TagIcon({ name }) {
    return (
        <svg className="tag-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {TAG_ICONS[name]}
        </svg>
    );
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function App() {
    const [profile, setProfile] = useState(null);
    const [gallery, setGallery] = useState(null);
    const [art, setArt] = useState(null);
    const [projects, setProjects] = useState(null);
    const [activeTab, setActiveTab] = useState('projects');
    const [assetsLoaded, setAssetsLoaded] = useState(false);
    const [spotifyReady, setSpotifyReady] = useState(false);
    const [songId, setSongId] = useState(null);
    useEffect(() => {
        if (profile?.photo) {
            document.documentElement.style.setProperty('--profile-photo-url', `url(${profile.photo})`);
        }
    }, [profile, projects]);

    useEffect(() => {

        fetch(`${API_URL}/api/profile`)
            .then(res => res.json())
            .then(data => setProfile(data))
            .catch(err => console.error('Error fetching profile:', err));

        fetch(`${API_URL}/api/song`)
            .then(res => res.json())
            .then(data => setSongId(data.id))
            .catch(err => console.error('Error fetching song:', err));

        fetch(`${API_URL}/api/projects`)
            .then(res => res.json())
            .then(data => setProjects(data))
            .catch(err => {
                console.error('Error fetching projects:', err);
                setProjects([]);
            });

        fetch(`${API_URL}/api/art`)
            .then(res => res.json())
            .then(data => setArt(data))
            .catch(err => {
                console.error('Error fetching art:', err);
                setArt([]);
            });

        fetch(`${API_URL}/api/photos`)
            .then(res => res.json())
            .then(data => setGallery(data))
            .catch(err => {
                console.error('Error fetching photos:', err);
                setGallery([]);
            });
    }, []);

    useEffect(() => {
        if (!profile || !projects) return;

        // The page opens on Projects, which only needs its list; Art and
        // Photos load when opened.
        const imagesToLoad = [profile.photo];

        const imagePromises = imagesToLoad.map(src => {
            return new Promise((resolve) => {
                const img = new Image();
                img.onload = () => resolve();
                img.onerror = () => resolve();
                img.src = src;
            });
        });

        Promise.all(imagePromises).then(() => {
            setAssetsLoaded(true);
        });
    }, [profile, projects]);

    if (!profile) {
        return (
            <div className="loading" role="status" aria-label="Loading">
                <div className="spinner" />
            </div>
        );
    }

    // The page is rendered (hidden) as soon as the profile arrives, so the
    // Spotify player starts loading alongside the gallery thumbnails. The page
    // is revealed once the thumbnails are in; the player fades in on its own.
    const revealed = assetsLoaded;

    return (
        <>
            {!revealed && (
                <div className="loading loading-overlay" role="status" aria-label="Loading">
                    <div className="spinner" />
                </div>
            )}
            <div className={`app${revealed ? '' : ' app-pending'}`}>
                <main className="main-content">
                    <div className="header-row fade-in-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '24px' }}>
                        <h1 className="name" style={{ margin: 0 }}>{profile.name}</h1>
                        <div className="header-socials">
                            <SocialIcon name="instagram" href={profile.instagram} />
                            <SocialIcon name="linkedin" href={profile.linkedin} />
                            <SocialIcon name="email" href={`mailto:${profile.email}`} />
                        </div>
                    </div>
                    <div className="fade-in-up profile-spotify-container" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', marginBottom: '32px', width: '100%' }}>
                        <img
                            src={profile.photo}
                            alt={profile.name}
                            className="photo-frame profile-photo-large"
                        />
                        <div className="spotify-slot">
                            {songId && <iframe
                                className={`spotify-embed${spotifyReady ? ' loaded' : ''}`}
                                src={`https://open.spotify.com/embed/track/${songId}?utm_source=generator&theme=1`}
                                allowFullScreen=""
                                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                                onLoad={() => setSpotifyReady(true)}
                                title="Spotify Playlist"
                            ></iframe>}
                        </div>
                    </div>
                    <div className="hero-bio fade-in-up" style={{ width: '100%' }}>
                        {[].concat(profile.bio).map((text) => <p key={text}>{text}</p>)}
                        {profile.current?.length > 0 && (
                            <div className="current-box">
                                {profile.current.map((text) => <p key={text}>{text}</p>)}
                            </div>
                        )}
                    </div>
                    {/* <hr className="content-divider fade-in-up" style={{ marginTop: '36px', marginBottom: '36px' }} /> */}
                    <nav className="nav fade-in-up" style={{ marginBottom: '12px', width: '100%' }}>
                        <a
                            href="#projects"
                            className={activeTab === 'projects' ? 'tag active' : 'tag'}
                            onClick={(e) => { e.preventDefault(); setActiveTab('projects'); }}
                        >
                            Projects
                        </a>
                        <a
                            href="#art"
                            className={activeTab === 'art' ? 'tag active' : 'tag'}
                            onClick={(e) => { e.preventDefault(); setActiveTab('art'); }}
                        >
                            Art
                        </a>
                        <a
                            href="#photos"
                            className={activeTab === 'photos' ? 'tag active' : 'tag'}
                            onClick={(e) => { e.preventDefault(); setActiveTab('photos'); }}
                        >
                            Photos
                        </a>
                        <a href={profile.resume} className="tag tag-external" target="_blank" rel="noopener noreferrer">
                            Resume
                            <TagIcon name="arrow" />
                        </a>
                    </nav>
                    <div key={activeTab} className="content-area fade-in-up">
                        {activeTab === 'projects'
                            ? <Projects projects={projects} />
                            : <Hero gallery={activeTab === 'art' ? art : gallery} tall={activeTab === 'art'} />}
                    </div>
                    <footer className="social-footer fade-in-up">
                        <SocialIcon name="github" href={profile.github} />
                        <SocialIcon name="instagram" href={profile.instagram} />
                        <SocialIcon name="spotify" href={profile.spotify} />
                        <SocialIcon name="linkedin" href={profile.linkedin} />
                        <SocialIcon name="email" href={`mailto:${profile.email}`} />
                    </footer>
                </main>
            </div>
        </>
    );
}

export default App;
