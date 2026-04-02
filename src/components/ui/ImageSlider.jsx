import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import './ImageSlider.css';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=600';

const ImageSlider = ({ images = [], alt = 'Vehicle' }) => {
    const validImages = Array.isArray(images) && images.length > 0 ? images.filter(url => url) : [];
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    // Auto-scroll logic
    useEffect(() => {
        if (validImages.length <= 1 || isHovered) return;
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % validImages.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [validImages.length, isHovered]);

    const handleNext = (e) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev + 1) % validImages.length);
    };

    const handlePrev = (e) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev === 0 ? validImages.length - 1 : prev - 1));
    };

    if (validImages.length === 0) {
        return (
            <div className="slider-container empty">
                <img src={DEFAULT_IMAGE} alt="Default Car" className="slider-image" />
            </div>
        );
    }

    return (
        <div 
            className="slider-container"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <img 
                src={validImages[currentIndex]} 
                alt={`${alt} - Image ${currentIndex + 1}`} 
                className="slider-image animate-fade-in"
                key={currentIndex} 
                onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
            />
            {validImages.length > 1 && (
                <>
                    <button className="slider-btn prev" onClick={handlePrev}>
                        <ChevronLeft size={18} />
                    </button>
                    <button className="slider-btn next" onClick={handleNext}>
                        <ChevronRight size={18} />
                    </button>
                    <div className="slider-counter">
                        <ImageIcon size={12} /> {currentIndex + 1}/{validImages.length}
                    </div>
                </>
            )}
        </div>
    );
};

export default ImageSlider;
