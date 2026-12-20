import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './Gallery.css';

function Gallery({ images }) {
    const [selectedImage, setSelectedImage] = useState(null);
    const [isClosing, setIsClosing] = useState(false);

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
    };

    return (
        <div className="gallery">
            <div className="gallery-grid">
                {images.map((image, index) => (
                    <div
                        key={image.src}
                        className="gallery-item fade-in-up"
                        style={{ animationDelay: `${index * 0.05}s` }}
                        onClick={() => openModal(image)}
                    >
                        <img src={image.src} alt="" loading="lazy" />
                    </div>
                ))}
            </div>

            {/* Just the photo; clicking anywhere or pressing Escape closes it. */}
            {selectedImage && createPortal(
                <div className={`modal-overlay ${isClosing ? 'closing' : ''}`} onClick={closeModal}>
                    <img
                        src={selectedImage.full}
                        alt=""
                        className={`modal-image ${isClosing ? 'closing' : ''}`}
                    />
                </div>,
                document.body
            )}
        </div>
    );
}

export default Gallery;
