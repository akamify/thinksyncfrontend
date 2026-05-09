"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Icon from "../../../components/ui/AppIcon";

const ImageSkeleton = () => (
  <div className="absolute inset-0 overflow-hidden bg-slate-100">
    <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-100 via-white to-slate-100" />
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex flex-col items-center gap-2 text-slate-300">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-8 w-8"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M8 10.5A1.5 1.5 0 1 0 8 7.5a1.5 1.5 0 0 0 0 3Z"
            fill="currentColor"
          />
          <path
            d="m4.8 16.2 4.4-4.4a1.5 1.5 0 0 1 2.1 0l1.1 1.1 3.9-3.9a1.5 1.5 0 0 1 2.1 0l1.7 1.7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  </div>
);

const ImageErrorState = () => (
  <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
    <div className="flex flex-col items-center gap-2 text-slate-400">
      <Icon name="PhotoIcon" size={24} />
      <span className="text-[10px] font-semibold uppercase tracking-wider">
        Unavailable
      </span>
    </div>
  </div>
);

const VideoThumbnailPlaceholder = ({ label = "Video" }) => (
  <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
    <div className="flex flex-col items-center gap-3 text-white/90">
      <div className="rounded-full bg-white/20 p-4 backdrop-blur-md transition-transform hover:scale-105">
        <Icon name="PlayIcon" size={20} className="text-white" />
      </div>
      <span className="text-xs font-semibold uppercase tracking-widest">
        {label}
      </span>
    </div>
  </div>
);

function buildMediaItems(space) {
  const video = space?.media?.video;
  const imagesArr = space?.media?.images || [];

  const items = [];

  if (video?.url) {
    items.push({
      id: `video-${video.s3Key || "main"}`,
      type: "video",
      url: video.url,
      poster: video.poster || "",
      caption: video.caption || space?.name || "Space video",
    });
  }

  imagesArr.forEach((img, idx) => {
    if (!img?.url) return;

    items.push({
      id: `img-${img._id || idx}`,
      type: "image",
      url: img.url,
      alt: img.caption || img.altText || space?.name || `Image ${idx + 1}`,
    });
  });

  return items;
}

function MediaRenderer({
  item,
  spaceName,
  loadedMedia,
  erroredMedia,
  onLoaded,
  onErrored,
  mode = "main",
  sizes = "100vw",
  fit = "cover",
}) {
  const loaded = !!loadedMedia[item.id];
  const errored = !!erroredMedia[item.id];
  const objectFit =
    fit === "contain" ? "object-contain" : "object-cover object-center";

  if (item.type === "image") {
    return (
      <>
        {!loaded && !errored && <ImageSkeleton />}
        <Image
          key={`${item.id}-${item.url}-${mode}`}
          src={item.url}
          alt={item.alt || spaceName || "image"}
          fill
          sizes={sizes}
          className={`${objectFit} transition-all duration-500 ease-in-out ${loaded ? "opacity-100 scale-100" : "opacity-0 scale-105"
            }`}
          priority={mode === "main"}
          onLoadingComplete={() => onLoaded(item.id)}
          onError={() => onErrored(item.id)}
        />
        {errored && <ImageErrorState />}
      </>
    );
  }

  if (item.type === "video") {

    return (
      <div className="absolute inset-0 bg-black">
        <video
          key={`${item.id}-${item.url}-${mode}`}
          src={item.url}
          controls
          playsInline
          preload="metadata"
          className={`absolute inset-0 h-full w-full object-contain`}
        />
      </div>
    );
  }

  return <ImageErrorState />;
}


// Size 1920 × 1280
function PrivateOfficeImageGallery({ space }) {

  const mediaItems = useMemo(() => buildMediaItems(space), [space]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadedMedia, setLoadedMedia] = useState({});
  const [erroredMedia, setErroredMedia] = useState({});

  const mediaSignature = useMemo(() => {
    return mediaItems
      .map((item) => `${item.id}:${item.url}:${item.poster || ""}`)
      .join("|");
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

  const current = mediaItems[selectedIndex];
  const badgeText =
    space?.badge || (space?.isPopular ? "Popular" : space?.featured ? "Featured" : "");

  const rightRailItems = [mediaItems[1] || null, mediaItems[2] || null];

  return (
    <>
      <section className="mx-auto w-full max-w-[1440px]">
        <div className="grid gap-3 lg:grid-cols-[3fr_1fr] lg:h-[60vh] lg:min-h-[450px] lg:max-h-[600px]">
          <div className="group relative h-[300px] overflow-hidden rounded-2xl bg-slate-100 shadow-sm sm:h-[400px] lg:h-full">
            {badgeText && (
              <div className="absolute left-4 top-4 z-10">
                <span className="flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm backdrop-blur-sm">
                  <span className="text-slate-900">★</span>
                  {badgeText}
                </span>
              </div>
            )}

            <button
              onClick={() => setIsFullscreen(true)}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-sm backdrop-blur-sm opacity-0 transition-all duration-300 group-hover:opacity-100 hover:scale-105 hover:bg-white lg:flex"
              aria-label="View fullscreen"
              type="button"
            >
              <Icon name="ArrowsPointingOutIcon" size={18} />
            </button>

            <MediaRenderer
              item={current}
              spaceName={space?.name}
              loadedMedia={loadedMedia}
              erroredMedia={erroredMedia}
              onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
              onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
              mode="main"
              sizes="(max-width: 1024px) 100vw, 75vw"
              fit="cover"
            />

            <div className="absolute bottom-4 right-4 z-10 lg:hidden">
              <div className="rounded-full bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                {selectedIndex + 1} / {mediaItems.length}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:hidden">
            {mediaItems.map((item, index) => (
              <button
                key={item.id}
                onClick={() => setSelectedIndex(index)}
                className={`relative aspect-[4/3] overflow-hidden rounded-xl transition-all ${index === selectedIndex
                    ? "ring-2 ring-slate-900 ring-offset-2"
                    : "opacity-70 hover:opacity-100"
                  }`}
                type="button"
              >
                <MediaRenderer
                  item={item}
                  spaceName={space?.name}
                  loadedMedia={loadedMedia}
                  erroredMedia={erroredMedia}
                  onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
                  onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
                  mode="thumb"
                  sizes="25vw"
                  fit="cover"
                />
              </button>
            ))}
          </div>

          <div className="hidden h-full grid-rows-3 gap-3 lg:grid">
            {rightRailItems.map((item, index) => {
              if (!item) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="rounded-2xl border border-slate-100 bg-slate-50"
                  />
                );
              }

              const realIndex = mediaItems.indexOf(item);

              return (
                <button
                  key={`${item.id}-${index}`}
                  onClick={() => setSelectedIndex(realIndex)}
                  className="group relative h-full w-full overflow-hidden rounded-2xl"
                  type="button"
                >
                  <div className="absolute inset-0 z-10 bg-slate-900/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <MediaRenderer
                    item={item}
                    spaceName={space?.name}
                    loadedMedia={loadedMedia}
                    erroredMedia={erroredMedia}
                    onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
                    onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
                    mode="thumb"
                    sizes="25vw"
                    fit="cover"
                  />
                </button>
              );
            })}

            <button
              onClick={() => setIsFullscreen(true)}
              className="group relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-slate-900 text-white transition-all duration-300 hover:bg-slate-800"
              type="button"
            >
              <div className="text-center transition-transform duration-300 group-hover:scale-105">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                  <Icon name="PhotoIcon" size={20} className="text-white" />
                </div>
                <p className="text-sm font-semibold tracking-wide">
                  View all {mediaItems.length} photos
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {isFullscreen && (
        <div className="fixed inset-0 z-[2000] bg-white backdrop-blur-lg">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-4 py-4 sm:px-6">
              <h3 className="text-lg font-medium text-white/90">
                {space?.name || "Gallery"}
              </h3>
              <button
                onClick={() => setIsFullscreen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-white transition-colors hover:bg-gray-800"
                aria-label="Close fullscreen"
                type="button"
              >
                <Icon name="XMarkIcon" size={20} />
              </button>
            </div>

            <div className="relative flex-1 items-center justify-center p-2 sm:flex sm:p-6">
              <div className="relative h-full w-full max-w-[1200px] max-h-[85vh]">
                <MediaRenderer
                  item={current}
                  spaceName={space?.name}
                  loadedMedia={loadedMedia}
                  erroredMedia={erroredMedia}
                  onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
                  onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
                  mode="main"
                  sizes="100vw"
                  fit="contain"
                />
              </div>

              {mediaItems.length > 1 && (
                <>
                  <button
                    onClick={() => setSelectedIndex((prev) => clampIndex(prev - 1))}
                    className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-white/20 sm:left-8"
                    type="button"
                  >
                    <Icon name="ChevronLeftIcon" size={24} />
                  </button>

                  <button
                    onClick={() => setSelectedIndex((prev) => clampIndex(prev + 1))}
                    className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-white/20 sm:right-8"
                    type="button"
                  >
                    <Icon name="ChevronRightIcon" size={24} />
                  </button>
                </>
              )}

              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-4 py-2 text-sm font-medium tracking-wide text-white backdrop-blur-md">
                {selectedIndex + 1} / {mediaItems.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Size 1280 × 720
function CoworkingImageGallery({ space }) {
  const mediaItems = useMemo(() => buildMediaItems(space), [space]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadedMedia, setLoadedMedia] = useState({});
  const [erroredMedia, setErroredMedia] = useState({});

  const mediaSignature = useMemo(() => {
    return mediaItems
      .map((item) => `${item.id}:${item.url}:${item.poster || ""}`)
      .join("|");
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

  const current = mediaItems[selectedIndex];

  return (
    <>
      <section className="space-y-4">
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100 shadow-sm sm:aspect-[16/9]">
          <MediaRenderer
            item={current}
            spaceName={space?.name}
            loadedMedia={loadedMedia}
            erroredMedia={erroredMedia}
            onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
            onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
            mode="main"
            sizes="(max-width: 768px) 100vw, 100vw"
            fit="cover"
          />

          <button
            onClick={() => setSelectedIndex((prev) => clampIndex(prev - 1))}
            className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition-transform hover:scale-110 sm:left-4 sm:h-12 sm:w-12"
            aria-label="Previous image"
            type="button"
          >
            <Icon name="ChevronLeftIcon" size={20} className="sm:h-6 sm:w-6" />
          </button>

          <button
            onClick={() => setSelectedIndex((prev) => clampIndex(prev + 1))}
            className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition-transform hover:scale-110 sm:right-4 sm:h-12 sm:w-12"
            aria-label="Next image"
            type="button"
          >
            <Icon name="ChevronRightIcon" size={20} className="sm:h-6 sm:w-6" />
          </button>

          <button
            onClick={() => setIsFullscreen(true)}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-slate-900 shadow-lg transition-transform hover:scale-110 sm:right-4 sm:top-4 sm:h-10 sm:w-10"
            aria-label="View fullscreen"
            type="button"
          >
            <Icon name="ArrowsPointingOutIcon" size={16} className="sm:h-5 sm:w-5" />
          </button>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-900 shadow-lg sm:bottom-4 sm:px-4 sm:py-2 sm:text-sm">
            {selectedIndex + 1} / {mediaItems.length}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3 md:grid-cols-6 lg:grid-cols-8">
          {mediaItems.map((item, index) => (
            <button
              key={item.id}
              onClick={() => setSelectedIndex(index)}
              className={`relative aspect-square overflow-hidden rounded-lg transition-all hover:scale-105 ${index === selectedIndex
                  ? "ring-2 ring-slate-900 ring-offset-2"
                  : "opacity-70 hover:opacity-100"
                }`}
              type="button"
            >
              <MediaRenderer
                item={item}
                spaceName={space?.name}
                loadedMedia={loadedMedia}
                erroredMedia={erroredMedia}
                onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
                onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
                mode="thumb"
                sizes="(max-width: 768px) 25vw, 12vw"
                fit="cover"
              />
            </button>
          ))}
        </div>
      </section>

      {isFullscreen && (
        <div className="fixed inset-0 z-[2000] bg-black">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-white/10 bg-black px-4 py-4 sm:px-6">
              <h3 className="text-lg font-semibold text-white sm:text-xl">
                {space?.name || "Space"}
              </h3>
              <button
                onClick={() => setIsFullscreen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10"
                aria-label="Close fullscreen"
                type="button"
              >
                <Icon name="XMarkIcon" size={24} />
              </button>
            </div>

            <div className="relative flex-1">
              <MediaRenderer
                item={current}
                spaceName={space?.name}
                loadedMedia={loadedMedia}
                erroredMedia={erroredMedia}
                onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
                onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
                mode="main"
                sizes="100vw"
                fit="contain"
              />

              <button
                onClick={() => setSelectedIndex((prev) => clampIndex(prev - 1))}
                className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition-transform hover:scale-110 sm:left-6 sm:h-14 sm:w-14"
                aria-label="Previous"
                type="button"
              >
                <Icon name="ChevronLeftIcon" size={24} className="sm:h-7 sm:w-7" />
              </button>

              <button
                onClick={() => setSelectedIndex((prev) => clampIndex(prev + 1))}
                className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition-transform hover:scale-110 sm:right-6 sm:h-14 sm:w-14"
                aria-label="Next"
                type="button"
              >
                <Icon name="ChevronRightIcon" size={24} className="sm:h-7 sm:w-7" />
              </button>

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-slate-900 shadow-lg">
                {selectedIndex + 1} / {mediaItems.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function ImageGallery({ space, spaceType, variant }) {
  const isPrivateOffice = ["private_office", "managed_office"].includes(variant || spaceType);

  if (isPrivateOffice) {
    return <PrivateOfficeImageGallery space={space} />;
  }

  return <CoworkingImageGallery space={space} />;
}
