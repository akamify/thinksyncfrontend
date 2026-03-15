"use client";

import { useState, useEffect } from "react";
import { useSpaceStore } from '../../../store/useSpaceStore';
import AppImage from "../../../components/ui/AppImage";
import Icon from "../../../components/ui/AppIcon";

const ImageGallery = () => {
  const space = useSpaceStore((s) => s.selectedSpace);

  // build media list: video first (if present) then images
  const video = space?.media?.video;
  const imagesArr = space?.media?.images || [];

  const mediaItems = [];

  if (video && video.url) {
    // use first image as poster if available
    const poster = imagesArr.length ? imagesArr[0].url : undefined;
    mediaItems.push({
      id: `video-${video.s3Key || "main"}`,
      type: "video",
      url: video.url,
      poster,
      caption: video.caption || space?.name || "space video",
    });
  }

  imagesArr.forEach((img, idx) => {
    mediaItems.push({
      id: `img-${img._id || idx}`,
      type: "image",
      url: img.url,
      alt: img.caption || img.altText || space?.name || `image ${idx + 1}`,
    });
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // reset selected index when media changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [space?.media]);

  // safety: if no media, render nothing (keeps UI clean)
  if (!mediaItems.length) return null;

  const handlePrevious = () => {
    setSelectedIndex((prev) => (prev === 0 ? mediaItems.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === mediaItems.length - 1 ? 0 : prev + 1));
  };

  const handleThumbnailClick = (index) => {
    setSelectedIndex(index);
  };

  const handleFullscreenToggle = () => {
    setIsFullscreen(!isFullscreen);
  };

  const current = mediaItems[selectedIndex];

  return (
    <>
      {/* Main Gallery */}
      <div className="space-y-4">
        {/* Main Image / Video */}
        <div className="relative aspect-video overflow-hidden rounded-xl bg-muted sm:aspect-[16/9]">
          {current.type === "image" ? (
            <AppImage
              src={current.url}
              alt={current.alt}
              className="h-full w-full object-cover"
            />
          ) : (
            <video
              src={current.url}
              poster={current.poster}
              controls
              className="h-full w-full object-contain"
            />
          )}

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

          {/* Image/Video Counter */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-card/90 px-3 py-1.5 font-caption text-xs font-medium text-foreground shadow-warm-md sm:bottom-4 sm:px-4 sm:py-2 sm:text-sm">
            {selectedIndex + 1} / {mediaItems.length}
          </div>
        </div>

        {/* Thumbnail Grid */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3 md:grid-cols-6 lg:grid-cols-8">
          {mediaItems.map((item, index) => (
            <button
              key={item.id}
              onClick={() => handleThumbnailClick(index)}
              className={`relative aspect-square overflow-hidden rounded-lg transition-smooth hover:scale-105 ${
                index === selectedIndex
                  ? "ring-3 ring-primary ring-offset-2"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              {item.type === "image" ? (
                <AppImage
                  src={item.url}
                  alt={item.alt || `Thumbnail ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  {/* video thumbnail uses poster if available else first image or fallback */}
                  <AppImage
                    src={item.poster || item.url}
                    alt={item.caption || "video thumbnail"}
                    className="h-full w-full object-cover"
                  />
                  {/* play icon overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="rounded-full bg-black/40 p-2">
                      <Icon name="PlayIcon" size={20} className="text-white" />
                    </div>
                  </div>
                </>
              )}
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
                {space?.name || "Space"}
              </h3>
              <button
                onClick={handleFullscreenToggle}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground"
                aria-label="Close fullscreen"
              >
                <Icon name="XMarkIcon" size={24} />
              </button>
            </div>

            {/* Fullscreen Content */}
            <div className="relative flex-1">
              {current.type === "image" ? (
                <AppImage
                  src={current.url}
                  alt={current.alt || space?.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <video
                  src={current.url}
                  poster={current.poster}
                  controls
                  autoPlay
                  className="h-full w-full object-contain"
                />
              )}

              <button
                onClick={handlePrevious}
                className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-warm-xl transition-smooth hover:scale-110 hover:bg-card sm:left-6 sm:h-14 sm:w-14"
                aria-label="Previous"
              >
                <Icon name="ChevronLeftIcon" size={24} className="sm:h-7 sm:w-7" />
              </button>

              <button
                onClick={handleNext}
                className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-warm-xl transition-smooth hover:scale-110 hover:bg-card sm:right-6 sm:h-14 sm:w-14"
                aria-label="Next"
              >
                <Icon name="ChevronRightIcon" size={24} className="sm:h-7 sm:w-7" />
              </button>

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-card/90 px-4 py-2 text-sm font-medium text-foreground shadow-warm-xl">
                {selectedIndex + 1} / {mediaItems.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ImageGallery;