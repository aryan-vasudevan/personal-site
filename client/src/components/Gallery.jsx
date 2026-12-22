import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Gallery.css';

function Gallery({ images, tall }) {
    const [selectedImage, setSelectedImage] = useState(null);
    const [isClosing, setIsClosing] = useState(false);
    const [fullLoaded, setFullLoaded] = useState(false);
    const [fades, setFades] = useState({ top: false, bottom: false });
    const scrollerRef = useRef(null);

    // Fade the top/bottom edge of the scroller only while there are photos
    // scrolled out of view on that side.
    const updateFades = () => {
        const el = scrollerRef.current;
        if (!el) return;
        const top = el.scrollTop > 1;
        const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
        setFades((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
    };

    // Re-check when the scroller or its contents change size (window resize,
    // photos loading in).
    useEffect(() => {
        const el = scrollerRef.current;
        if (!el) return;
        const observer = new ResizeObserver(updateFades);
        observer.observe(el);
        observer.observe(el.firstElementChild);
        updateFades();
        return () => observer.disconnect();
    }, [images]);

    // Once the page is idle, warm the browser cache with the full-size images
    // one at a time, so opening any photo is instant. Skipped on data saver.
    useEffect(() => {
        if (!images?.length || navigator.connection?.saveData) return;

        let cancelled = false;
        const preload = async () => {
            for (const image of images) {
                if (cancelled) return;
                await new Promise((resolve) => {
                    const img = new Image();
                    img.onload = img.onerror = resolve;
                    img.src = image.full;
                });
            }
        };

        const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1000));
        const cancelIdle = window.cancelIdleCallback || clearTimeout;
        const handle = idle(preload);
        return () => {
            cancelled = true;
            cancelIdle(handle);
        };
    }, [images]);

    const closeModal = () => {
        setIsClosing(true);
        setTimeout(() => {
            setSelectedImage(null);
            setIsClosing(false);
        }, 300); // Match animation duration
    };

    useEffect(() => {
        if (!selectedImage) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') closeModal();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedImage]);

    if (!images || images.length === 0) {
        return null;
    }

    const openModal = (image) => {
        setSelectedImage(image);
        setIsClosing(false);
        setFullLoaded(false);
    };

    return (
        <div className={`gallery-frame${tall ? ' tall' : ''}${fades.top ? ' fade-top' : ''}${fades.bottom ? ' fade-bottom' : ''}`}>
            <div className="gallery" ref={scrollerRef} onScroll={updateFades}>
                <div className="gallery-grid">
                    {images.map((image, index) => (
                        <div
                            key={image.src}
                            className="photo-frame gallery-item fade-in-up"
                            style={{ animationDelay: `${index * 0.05}s` }}
                            onClick={() => openModal(image)}
                        >
                            <img src={image.src} alt="" loading="lazy" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Just the photo; clicking anywhere or pressing Escape closes it.
                It fades in once loaded, with a spinner if it isn't cached yet. */}
            {selectedImage && createPortal(
                <div className={`modal-overlay ${isClosing ? 'closing' : ''}`} onClick={closeModal}>
                    {!fullLoaded && <div className="spinner modal-spinner" />}
                    <img
                        key={selectedImage.full}
                        src={selectedImage.full}
                        alt=""
                        onLoad={() => setFullLoaded(true)}
                        onError={() => setFullLoaded(true)}
                        className={`modal-image ${fullLoaded ? 'loaded' : ''} ${isClosing ? 'closing' : ''}`}
                    />
                </div>,
                document.body
            )}
        </div>
    );
}

export default Gallery;
