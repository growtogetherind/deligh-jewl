// src/components/ui/ProductImageZoom.jsx
// Amazon-style interactive hover zoom lens and modal inspection.

import { useState, useRef, useEffect, useCallback } from 'react';
import { ZoomIn, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import { transformCloudinaryUrl } from '../../lib/cloudinary';
import AmazonImageModal from './AmazonImageModal';
import './ProductImageZoom.css';

export default function ProductImageZoom({
  images = [],
  activeImage = 0,
  onActiveImageChange,
  product = {},
  productName = 'Delight Jewellery',
  className = '',
  imageLoading = false,
  setImageLoading,
  extraTopRight = null,
  selectedMetal = null,
  selectedSize = null,
}) {
  const [isHovering, setIsHovering] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const containerRef = useRef(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [lensPos, setLensPos] = useState({ x: 0, y: 0, width: 180, height: 180, visible: false });
  const [flyoutSize, setFlyoutSize] = useState({ width: 500, height: 500 });

  const ZOOM_FACTOR = 2.5;
  const activeImageUrl = images[activeImage] || images[0] || '';

  useEffect(() => {
    const checkTouch = () => {
      setIsTouchDevice(
        'ontouchstart' in window || 
        navigator.maxTouchPoints > 0 || 
        window.matchMedia('(hover: none)').matches
      );
    };
    checkTouch();
  }, []);

  const updateSizes = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setContainerSize({ width: rect.width, height: rect.height });

    const availableRight = window.innerWidth - rect.right - 36;
    const computedWidth = Math.max(360, Math.min(560, availableRight));
    const computedHeight = Math.min(500, Math.max(360, rect.height));

    setFlyoutSize({ width: computedWidth, height: computedHeight });
  }, []);

  useEffect(() => {
    updateSizes();
    window.addEventListener('resize', updateSizes);
    return () => window.removeEventListener('resize', updateSizes);
  }, [updateSizes, activeImageUrl]);

  const handleMouseMove = (e) => {
    if (isTouchDevice || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const cursorX = e.clientX - rect.left;
    const cursorY = e.clientY - rect.top;

    const lensWidth = Math.max(120, containerSize.width / ZOOM_FACTOR);
    const lensHeight = Math.max(120, containerSize.height / ZOOM_FACTOR);

    let x = cursorX - lensWidth / 2;
    let y = cursorY - lensHeight / 2;

    x = Math.max(0, Math.min(x, containerSize.width - lensWidth));
    y = Math.max(0, Math.min(y, containerSize.height - lensHeight));

    setLensPos({
      x,
      y,
      width: lensWidth,
      height: lensHeight,
      visible: true
    });
    setIsHovering(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setLensPos(prev => ({ ...prev, visible: false }));
  };

  return (
    <div className={`relative ${className}`}>
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => setIsModalOpen(true)}
        className="zoom-container relative w-full aspect-square bg-slate-50 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80 flex items-center justify-center p-6 transition-all"
      >
        <img
          src={transformCloudinaryUrl(activeImageUrl, { width: 900 })}
          alt={productName}
          className="w-full h-full object-contain pointer-events-none transition-transform duration-300"
          onLoad={() => setImageLoading && setImageLoading(false)}
        />

        {extraTopRight && (
          <div className="absolute top-4 right-4 z-20" onClick={(e) => e.stopPropagation()}>
            {extraTopRight}
          </div>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsModalOpen(true);
          }}
          className="absolute bottom-4 right-4 z-20 p-2.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-md text-slate-700 dark:text-slate-200 hover:text-gold-500 transition-all border border-slate-200/60 dark:border-slate-700/60 hover:scale-110"
          title="Fullscreen Inspection"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        {/* Hover Lens */}
        {!isTouchDevice && isHovering && lensPos.visible && (
          <div
            className="zoom-lens"
            style={{
              left: `${lensPos.x}px`,
              top: `${lensPos.y}px`,
              width: `${lensPos.width}px`,
              height: `${lensPos.height}px`,
            }}
          />
        )}

        {/* Amazon-style Magnified Flyout on the right */}
        {!isTouchDevice && isHovering && lensPos.visible && (
          <div
            className="zoom-flyout"
            style={{
              width: `${flyoutSize.width}px`,
              height: `${flyoutSize.height}px`,
            }}
          >
            <div
              style={{
                width: `${containerSize.width * ZOOM_FACTOR}px`,
                height: `${containerSize.height * ZOOM_FACTOR}px`,
                transform: `translate(-${lensPos.x * ZOOM_FACTOR}px, -${lensPos.y * ZOOM_FACTOR}px)`,
                position: 'absolute',
              }}
            >
              <img
                src={transformCloudinaryUrl(activeImageUrl, { width: 1600 })}
                alt="Zoomed Detail"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        )}
      </div>

      <AmazonImageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        images={images}
        activeImage={activeImage}
        onActiveImageChange={onActiveImageChange}
        product={product}
        selectedMetal={selectedMetal}
        selectedSize={selectedSize}
      />
    </div>
  );
}

