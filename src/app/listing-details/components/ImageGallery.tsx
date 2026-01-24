'use client';

import { useState } from 'react';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

interface GalleryImage {
  id: number;
  url: string;
  alt: string;
}

interface ImageGalleryProps {
  images: GalleryImage[];
  spaceName: string;
}

const ImageGallery = ({ images, spaceName }: ImageGalleryProps) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handlePrevious = () => {
    setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleThumbnailClick = (index: number) => {
    setSelectedIndex(index);
  };

  const handleFullscreenToggle = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <>
      {/* Main Gallery */}
      <div className="space-y-4">
        {/* Main Image */}
        <div className="relative aspect-video overflow-hidden rounded-xl bg-muted sm:aspect-[16/9]">
          <AppImage
            src={images[selectedIndex].url}
            alt={images[selectedIndex].alt}
            className="h-full w-full object-cover"
          />
          
          {/* Navigation Arrows */}
          <button
            onClick={handlePrevious}
            className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-warm-lg transition-smooth hover:scale-110 hover:bg-card sm:left-4 sm:h-12 sm:w-12"
            aria-label="Previous image"
          >
            <Icon name="ChevronLeftIcon" size={20} className="sm:h-6 sm:w-6" />
          </button>
          
          <button
            onClick={handleNext}
            className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-warm-lg transition-smooth hover:scale-110 hover:bg-card sm:right-4 sm:h-12 sm:w-12"
            aria-label="Next image"
          >
            <Icon name="ChevronRightIcon" size={20} className="sm:h-6 sm:w-6" />
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={handleFullscreenToggle}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-card/90 text-foreground shadow-warm-md transition-smooth hover:scale-110 hover:bg-card sm:right-4 sm:top-4 sm:h-10 sm:w-10"
            aria-label="View fullscreen"
          >
            <Icon name="ArrowsPointingOutIcon" size={16} className="sm:h-5 sm:w-5" />
          </button>

          {/* Image Counter */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-card/90 px-3 py-1.5 font-caption text-xs font-medium text-foreground shadow-warm-md sm:bottom-4 sm:px-4 sm:py-2 sm:text-sm">
            {selectedIndex + 1} / {images.length}
          </div>
        </div>

        {/* Thumbnail Grid */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3 md:grid-cols-6 lg:grid-cols-8">
          {images.map((image, index) => (
            <button
              key={image.id}
              onClick={() => handleThumbnailClick(index)}
              className={`relative aspect-square overflow-hidden rounded-lg transition-smooth hover:scale-105 ${
                index === selectedIndex
                  ? 'ring-3 ring-primary ring-offset-2' :'opacity-70 hover:opacity-100'
              }`}
            >
              <AppImage
                src={image.url}
                alt={`Thumbnail ${index + 1} of ${spaceName}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-[2000] bg-background">
          <div className="flex h-full flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
              <h3 className="font-heading text-xl font-semibold text-foreground">
                {spaceName}
              </h3>
              <button
                onClick={handleFullscreenToggle}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground"
                aria-label="Close fullscreen"
              >
                <Icon name="XMarkIcon" size={24} />
              </button>
            </div>

            {/* Fullscreen Image */}
            <div className="relative flex-1">
              <AppImage
                src={images[selectedIndex].url}
                alt={images[selectedIndex].alt}
                className="h-full w-full object-contain"
              />
              
              <button
                onClick={handlePrevious}
                className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-warm-xl transition-smooth hover:scale-110 hover:bg-card sm:left-6 sm:h-14 sm:w-14"
                aria-label="Previous image"
              >
                <Icon name="ChevronLeftIcon" size={24} className="sm:h-7 sm:w-7" />
              </button>
              
              <button
                onClick={handleNext}
                className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-warm-xl transition-smooth hover:scale-110 hover:bg-card sm:right-6 sm:h-14 sm:w-14"
                aria-label="Next image"
              >
                <Icon name="ChevronRightIcon" size={24} className="sm:h-7 sm:w-7" />
              </button>

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-card/90 px-4 py-2 font-caption text-sm font-medium text-foreground shadow-warm-xl sm:bottom-6 sm:px-6 sm:py-3 sm:text-base">
                {selectedIndex + 1} / {images.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ImageGallery;