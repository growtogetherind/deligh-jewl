// src/components/ui/AmazonImageModal.jsx
// Fullscreen high-resolution lightbox viewer for jewellery items.

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { transformCloudinaryUrl } from '../../lib/cloudinary';

export default function AmazonImageModal({
  isOpen,
  onClose,
  images = [],
  activeImage = 0,
  onActiveImageChange,
  product = {},
  selectedMetal = null,
  selectedSize = null,
}) {
  const [currentIndex, setCurrentIndex] = useState(activeImage);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(activeImage);
    }
  }, [isOpen, activeImage]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, images.length]);

  if (!isOpen || !images || images.length === 0) return null;

  const currentImgUrl = images[currentIndex] || images[0] || '';
  const hasMultiple = images.length > 1;

  const handlePrev = (e) => {
    if (e) e.stopPropagation();
    if (!hasMultiple) return;
    const prevIdx = (currentIndex - 1 + images.length) % images.length;
    setCurrentIndex(prevIdx);
    if (onActiveImageChange) onActiveImageChange(prevIdx);
  };

  const handleNext = (e) => {
    if (e) e.stopPropagation();
    if (!hasMultiple) return;
    const nextIdx = (currentIndex + 1) % images.length;
    setCurrentIndex(nextIdx);
    if (onActiveImageChange) onActiveImageChange(nextIdx);
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-5xl w-full h-[90vh] flex flex-col items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-11 h-11 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-all border border-white/20"
          aria-label="Close modal"
        >
          <X size={22} />
        </button>

        <div className="flex-1 w-full flex items-center justify-center overflow-hidden relative">
          <img
            src={transformCloudinaryUrl(currentImgUrl, { width: 1800 })}
            alt={product.name || 'Jewellery preview'}
            className="max-w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl transition-all duration-300"
          />

          {hasMultiple && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-2 md:left-4 w-12 h-12 bg-black/60 hover:bg-black/90 text-white rounded-full flex items-center justify-center border border-white/20 transition-all hover:scale-105"
                aria-label="Previous image"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-2 md:right-4 w-12 h-12 bg-black/60 hover:bg-black/90 text-white rounded-full flex items-center justify-center border border-white/20 transition-all hover:scale-105"
                aria-label="Next image"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}
        </div>

        {hasMultiple && (
          <div className="h-20 w-full flex items-center justify-center gap-3 mt-4 overflow-x-auto py-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCurrentIndex(idx);
                  if (onActiveImageChange) onActiveImageChange(idx);
                }}
                className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                  idx === currentIndex
                    ? 'border-gold-400 scale-105 shadow-lg'
                    : 'border-white/20 opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={transformCloudinaryUrl(img, { width: 140 })}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

