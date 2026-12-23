import { useState, useEffect } from 'react';
import './Projects.css';

// Each project from content.json is a row: title, small tags (e.g.
// "project", "blog"), an optional video link, and a description. The whole
// row links to the project; hovering it shows its preview image on the right.
function Projects({ projects: data }) {
    const [hovered, setHovered] = useState(null);
    // The page can render before the list arrives.
    const projects = data ?? [];

    // Fetch preview images up front so they appear instantly on hover.
    useEffect(() => {
        projects.forEach((p) => {
            if (p.image) new Image().src = p.image;
        });
    }, [data]);

    if (!projects.length) {
        return null;
    }

    return (
        <section className="projects">
            <ul className="project-list">
                {projects.map((project, index) => (
                    <li
                        key={project.title}
                        className="project-row fade-in-up"
                        style={{ animationDelay: `${index * 0.05}s` }}
                        onMouseEnter={() => setHovered(project)}
                        onMouseLeave={() => setHovered(null)}
                    >
                        <div className="project-heading">
                            {/* Stretched over the whole row, so the row is the link. */}
                            <a
                                className="project-title"
                                href={project.url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {project.title}
                            </a>
                            {project.tags?.map((tag) => (
                                <span key={tag} className="project-tag">{tag}</span>
                            ))}
                            {project.video && (
                                <a
                                    className="project-video"
                                    href={project.video}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${project.title} video demo`}
                                    title="Video demo"
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <rect x="2" y="5" width="15" height="14" rx="2" />
                                        <path d="M17 10l5-3v10l-5-3z" />
                                    </svg>
                                </a>
                            )}
                        </div>
                        {project.description && <p className="project-description">{project.description}</p>}
                    </li>
                ))}
            </ul>

            <div className="project-preview" aria-hidden="true">
                {projects.filter((p) => p.image).map((p) => (
                    <img
                        key={p.image}
                        src={p.image}
                        alt=""
                        className={hovered === p ? 'visible' : ''}
                    />
                ))}
            </div>
        </section>
    );
}

export default Projects;
