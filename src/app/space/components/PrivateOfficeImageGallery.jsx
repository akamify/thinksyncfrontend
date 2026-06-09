"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Icon from "../../../components/ui/AppIcon";

const ImageSkeleton = () => (
  <div className="absolute inset-0 overflow-hidden bg-slate-200">
    <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200" />
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex flex-col items-center gap-2 text-slate-400">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-7 w-7 opacity-70"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M8 10.5A1.5 1.5 0 1 0 8 7.5a1.5 1.5 0 0 0 0 3Z"
            fill="currentColor"
            opacity="0.5"
          />
          <path
            d="m4.8 16.2 4.4-4.4a1.5 1.5 0 0 1 2.1 0l1.1 1.1 3.9-3.9a1.5 1.5 0 0 1 2.1 0l1.7 1.7"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.55"
          />
        </svg>
        <span className="text-[10px] font-bold uppercase tracking-widest">
          Loading
        </span>
      </div>
    </div>
  </div>
);

const ImageErrorState = () => (
  <div className="absolute inset-0 flex items-center justify-center bg-slate-100">
    <div className="flex flex-col items-center gap-2 text-slate-400">
      <Icon name="PhotoIcon" size={22} />
      <span className="text-[10px] font-bold uppercase tracking-widest">
        Image unavailable
      </span>
    </div>
  </div>
);

const VideoThumbnailPlaceholder = ({ label = "Video" }) => (
  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700">
    <div className="flex flex-col items-center gap-2 text-white/80">
      <div className="rounded-full bg-white/15 p-3">
        <Icon name="PlayIcon" size={18} className="text-white" />
      </div>
      <span className="text-[10px] font-bold uppercase tracking-widest">
        {label}
      </span>
    </div>
  </div>
);

export default function PrivateOfficeImageGallery({ space }) {
  const video = space?.media?.video;
  const imagesArr = space?.media?.images || [];

  const mediaItems = useMemo(() => {
    const items = [];

    if (video?.url) {
      items.push({
        id: `video-${video.s3Key || "main"}`,
        type: "video",
        url: video.url,
        mimeType: video.mimeType || "video/mp4",
        poster: video.poster || "",
        caption: video.caption || space?.name || "space video",
      });
    }

    imagesArr.forEach((img, idx) => {
      if (!img?.url) return;

      items.push({
        id: `img-${img._id || idx}`,
        type: "image",
        url: img.url,
        alt: img.caption || img.altText || space?.name || `image ${idx + 1}`,
      });
    });

    return items;
  }, [video, imagesArr, space?.name]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadedMedia, setLoadedMedia] = useState({});
  const [erroredMedia, setErroredMedia] = useState({});

  const mediaSignature = useMemo(() => {
    return mediaItems.map((item) => `${item.id}:${item.url}:${item.poster || ""}`).join("|");
  }, [mediaItems]);

  useEffect(() => {
    setSelectedIndex(0);
    setLoadedMedia({});
    setErroredMedia({});
  }, [mediaSignature]);

  if (!mediaItems.length) return null;

  const clampIndex = (index) => {
    if (index < 0) return mediaItems.length - 1;
    if (index >= mediaItems.length) return 0;
    return index;
  };

  const handlePrevious = () => setSelectedIndex((prev) => clampIndex(prev - 1));
  const handleNext = () => setSelectedIndex((prev) => clampIndex(prev + 1));
  const handleFullscreenToggle = () => setIsFullscreen((prev) => !prev);

  const current = mediaItems[selectedIndex];
  const currentLoaded = !!loadedMedia[current.id];
  const currentErrored = !!erroredMedia[current.id];

  const badgeText =
    space?.badge || (space?.isPopular ? "Popular" : space?.featured ? "Featured" : "");

  const railSource = mediaItems.slice(1);
  const desktopRailItems = useMemo(() => {
    if (!railSource.length) return [];
    const targetCount = Math.min(3, Math.max(railSource.length, 3));
    return Array.from({ length: targetCount }, (_, idx) => railSource[idx % railSource.length]);
  }, [railSource]);

  const renderMedia = (item, mode = "main") => {
    const itemLoaded = !!loadedMedia[item.id];
    const itemErrored = !!erroredMedia[item.id];

    if (item.type === "image") {
      return (
        <>
          {!itemLoaded && !itemErrored && <ImageSkeleton />}
          <Image
            key={`${item.id}-${item.url}-${mode}`}
            src={item.url}
            alt={item.alt || space?.name || "image"}
            fill
            sizes={mode === "main" ? "100vw" : "(max-width: 768px) 25vw, 18vw"}
            className={`object-cover transition-opacity duration-300 ${itemLoaded ? "opacity-100" : "opacity-0"}`}
            priority={mode === "main" || selectedIndex === 0}
            onLoadingComplete={() => {
              setLoadedMedia((prev) => ({ ...prev, [item.id]: true }));
            }}
            onError={() => {
              setErroredMedia((prev) => ({ ...prev, [item.id]: true }));
            }}
          />
          {itemErrored && <ImageErrorState />}
        </>
      );
    }

    return (
      <>
        {item.poster ? (
          <>
            {!itemLoaded && !itemErrored && <ImageSkeleton />}
            <Image
              key={`${item.id}-${item.poster}-${mode}`}
              src={item.poster}
              alt={item.caption || "video thumbnail"}
              fill
              sizes={mode === "main" ? "100vw" : "(max-width: 768px) 25vw, 18vw"}
              className={`object-cover transition-opacity duration-300 ${itemLoaded ? "opacity-100" : "opacity-0"}`}
              priority={mode === "main" || selectedIndex === 0}
              onLoadingComplete={() => {
                setLoadedMedia((prev) => ({ ...prev, [item.id]: true }));
              }}
              onError={() => {
                setErroredMedia((prev) => ({ ...prev, [item.id]: true }));
              }}
            />
            {itemErrored && <VideoThumbnailPlaceholder label="Video" />}
          </>
        ) : (
          <VideoThumbnailPlaceholder label="Video" />
        )}

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-full bg-black/40 p-2">
            <Icon name="PlayIcon" size={20} className="text-white" />
          </div>
        </div>
      </>
    );
  };

  return (
    <>
      <section className="space-y-4">
        {/* PRIVATE OFFICE LAYOUT */}
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_clamp(170px,23vw,240px)]">
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-[28px] bg-slate-100 shadow-sm ring-1 ring-slate-200 min-h-[420px] sm:min-h-[520px] lg:min-h-[640px]">
              {badgeText ? (
                <div className="absolute left-3 top-3 z-10">
                  <span className="inline-flex items-center gap-1 rounded-md bg-white px-3 py-2 text-xs font-medium text-slate-900 shadow-sm">
                    <span className="text-orange-500">★</span>
                    {badgeText}
                  </span>
                </div>
              ) : null}

              <button
                onClick={handleFullscreenToggle}
                className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-md transition hover:scale-105 hover:bg-white"
                aria-label="View fullscreen"
                type="button"
              >
                <Icon name="ArrowsPointingOutIcon" size={16} />
              </button>

              <div className="relative h-full min-h-[420px] w-full sm:min-h-[520px] lg:min-h-[640px]">
                {renderMedia(current, "main")}
              </div>

              <div className="absolute bottom-3 right-3 z-10">
                <div className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-900 shadow-md">
                  {selectedIndex + 1} / {mediaItems.length}
                </div>
              </div>
            </div>
          </div>

          <div className="hidden lg:grid h-full gap-3 grid-rows-[repeat(3,minmax(0,1fr))_auto]">
            {desktopRailItems.map((item, index) => {
              const realIndex = mediaItems.indexOf(item);
              const thumbLoaded = !!loadedMedia[item.id];
              const thumbErrored = !!erroredMedia[item.id];

              return (
                <button
                  key={`${item.id}-${index}`}
                  onClick={() => setSelectedIndex(realIndex)}
                  className={`relative min-h-[140px] overflow-hidden rounded-[22px] transition ${
                    realIndex === selectedIndex
                      ? "ring-2 ring-primary ring-offset-2"
                      : "opacity-85 hover:opacity-100"
                  }`}
                  type="button"
                >
                  <div className="relative h-full w-full">
                    {item.type === "image" ? (
                      <>
                        {!thumbLoaded && !thumbErrored && <ImageSkeleton />}
                        <Image
                          key={`${item.id}-${item.url}-desk-thumb-${index}`}
                          src={item.url}
                          alt={item.alt || `Thumbnail ${realIndex + 1}`}
                          fill
                          sizes="18vw"
                          className={`object-cover transition-opacity duration-300 ${
                            thumbLoaded ? "opacity-100" : "opacity-0"
                          }`}
                          onLoadingComplete={() => {
                            setLoadedMedia((prev) => ({ ...prev, [item.id]: true }));
                          }}
                          onError={() => {
                            setErroredMedia((prev) => ({ ...prev, [item.id]: true }));
                          }}
                        />
                        {thumbErrored && <ImageErrorState />}
                      </>
                    ) : (
                      <>
                        {item.poster ? (
                          <>
                            {!thumbLoaded && !thumbErrored && <ImageSkeleton />}
                            <Image
                              key={`${item.id}-${item.poster}-desk-thumb-${index}`}
                              src={item.poster}
                              alt={item.caption || "video thumbnail"}
                              fill
                              sizes="18vw"
                              className={`object-cover transition-opacity duration-300 ${
                                thumbLoaded ? "opacity-100" : "opacity-0"
                              }`}
                              onLoadingComplete={() => {
                                setLoadedMedia((prev) => ({ ...prev, [item.id]: true }));
                              }}
                              onError={() => {
                                setErroredMedia((prev) => ({ ...prev, [item.id]: true }));
                              }}
                            />
                            {thumbErrored && <VideoThumbnailPlaceholder label="Video" />}
                          </>
                        ) : (
                          <VideoThumbnailPlaceholder label="Video" />
                        )}

                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="rounded-full bg-black/40 p-2">
                            <Icon name="PlayIcon" size={18} className="text-white" />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </button>
              );
            })}

            {mediaItems.length > 3 ? (
              <button
                onClick={handleFullscreenToggle}
                className="relative overflow-hidden rounded-[22px] bg-slate-900 text-white transition hover:opacity-95"
                type="button"
              >
                <div className="flex h-full min-h-[140px] items-center justify-center p-4 text-center">
                  <div>
                    <div className="mx-auto mb-2 rounded-full bg-white/10 p-3">
                      <Icon name="PhotoIcon" size={20} className="text-white" />
                    </div>
                    <p className="text-sm font-medium">
                      View all {mediaItems.length} photos
                    </p>
                  </div>
                </div>
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:hidden">
            {mediaItems.map((item, index) => {
              const thumbLoaded = !!loadedMedia[item.id];
              const thumbErrored = !!erroredMedia[item.id];

              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedIndex(index)}
                  className={`relative aspect-[4/3] overflow-hidden rounded-xl ring-offset-2 transition ${
                    index === selectedIndex
                      ? "ring-2 ring-primary"
                      : "opacity-80 hover:opacity-100"
                  }`}
                  type="button"
                >
                  {item.type === "image" ? (
                    <>
                      {!thumbLoaded && !thumbErrored && <ImageSkeleton />}
                      <Image
                        key={`${item.id}-${item.url}-mobile-thumb`}
                        src={item.url}
                        alt={item.alt || `Thumbnail ${index + 1}`}
                        fill
                        sizes="25vw"
                        className={`object-cover transition-opacity duration-300 ${
                          thumbLoaded ? "opacity-100" : "opacity-0"
                        }`}
                        onLoadingComplete={() => {
                          setLoadedMedia((prev) => ({ ...prev, [item.id]: true }));
                        }}
                        onError={() => {
                          setErroredMedia((prev) => ({ ...prev, [item.id]: true }));
                        }}
                      />
                      {thumbErrored && <ImageErrorState />}
                    </>
                  ) : (
                    <>
                      {item.poster ? (
                        <>
                          {!thumbLoaded && !thumbErrored && <ImageSkeleton />}
                          <Image
                            key={`${item.id}-${item.poster}-mobile-thumb`}
                            src={item.poster}
                            alt={item.caption || "video thumbnail"}
                            fill
                            sizes="25vw"
                            className={`object-cover transition-opacity duration-300 ${
                              thumbLoaded ? "opacity-100" : "opacity-0"
                            }`}
                            onLoadingComplete={() => {
                              setLoadedMedia((prev) => ({ ...prev, [item.id]: true }));
                            }}
                            onError={() => {
                              setErroredMedia((prev) => ({ ...prev, [item.id]: true }));
                            }}
                          />
                          {thumbErrored && <VideoThumbnailPlaceholder label="Video" />}
                        </>
                      ) : (
                        <VideoThumbnailPlaceholder label="Video" />
                      )}

                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="rounded-full bg-black/40 p-2">
                          <Icon name="PlayIcon" size={18} className="text-white" />
                        </div>
                      </div>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {isFullscreen && (
        <div className="fixed inset-0 z-[2000] bg-background">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-border bg-card px-4 py-4 sm:px-6">
              <h3 className="font-heading text-lg font-semibold text-foreground sm:text-xl">
                {space?.name || "Space"}
              </h3>
              <button
                onClick={handleFullscreenToggle}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground"
                aria-label="Close fullscreen"
                type="button"
              >
                <Icon name="XMarkIcon" size={24} />
              </button>
            </div>

            <div className="relative flex-1">
              {current.type === "image" ? (
                <>
                  {!currentLoaded && !currentErrored && <ImageSkeleton />}
                  <Image
                    key={`${current.id}-${current.url}-fullscreen`}
                    src={current.url}
                    alt={current.alt || space?.name}
                    fill
                    sizes="100vw"
                    className={`object-contain transition-opacity duration-300 ${
                      currentLoaded ? "opacity-100" : "opacity-0"
                    }`}
                    priority
                    onLoadingComplete={() => {
                      setLoadedMedia((prev) => ({ ...prev, [current.id]: true }));
                    }}
                    onError={() => {
                      setErroredMedia((prev) => ({ ...prev, [current.id]: true }));
                    }}
                  />
                  {currentErrored && <ImageErrorState />}
                </>
              ) : (
                <video
                  poster={current.poster || undefined}
                  controls
                  autoPlay
                  className="h-full w-full object-contain"
                >
                  <source src={current.url} type={current.mimeType || "video/mp4"} />
                </video>
              )}

              <button
                onClick={handlePrevious}
                className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-warm-xl transition-smooth hover:scale-110 hover:bg-card sm:left-6 sm:h-14 sm:w-14"
                aria-label="Previous"
                type="button"
              >
                <Icon name="ChevronLeftIcon" size={24} className="sm:h-7 sm:w-7" />
              </button>

              <button
                onClick={handleNext}
                className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-warm-xl transition-smooth hover:scale-110 hover:bg-card sm:right-6 sm:h-14 sm:w-14"
                aria-label="Next"
                type="button"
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
}
