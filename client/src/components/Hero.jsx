import Gallery from './Gallery';

function Hero({ gallery, tall }) {
    return (
        <div className="hero-content">
            <Gallery images={gallery} tall={tall} />
        </div>
    );
}

export default Hero;
