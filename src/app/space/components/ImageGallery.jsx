'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';

function InlineIcon({ name, size = 20, className = '' }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    className,
    xmlns: 'http://www.w3.org/2000/svg',
  };

  switch (name) {
    case 'Photo':
      return (
        <svg {...common}>
          <path
            d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M8 10.5A1.5 1.5 0 1 0 8 7.5a1.5 1.5 0 0 0 0 3Z" fill="currentColor" />
          <path
            d="m4.8 16.2 4.4-4.4a1.5 1.5 0 0 1 2.1 0l1.1 1.1 3.9-3.9a1.5 1.5 0 0 1 2.1 0l1.7 1.7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'Play':
      return (
        <svg {...common}>
          <path
            d="M8.5 6.9v10.2c0 1.1 1.2 1.8 2.1 1.2l8-5.1c.8-.5.8-1.7 0-2.2l-8-5.1c-.9-.6-2.1.1-2.1 1.2Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'Expand':
      return (
        <svg {...common}>
          <path
            d="M9 4H5.5A1.5 1.5 0 0 0 4 5.5V9"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M15 20h3.5A1.5 1.5 0 0 0 20 18.5V15"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Close':
      return (
        <svg {...common}>
          <path
            d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'ChevronLeft':
      return (
        <svg {...common}>
          <path
            d="M14.5 5.5 8 12l6.5 6.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ChevronRight':
      return (
        <svg {...common}>
          <path
            d="M9.5 5.5 16 12l-6.5 6.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'Star':
      return (
        <svg {...common}>
          <path
            d="M12 3.8l2.7 5.45 6.02.88-4.36 4.26 1.03 6L12 17.56 6.61 20.39l1.03-6L3.28 10.13l6.02-.88L12 3.8Z"
            fill="currentColor"
          />
        </svg>
      );
    default:
      return null;
  }
}

const ImageSkeleton = () => (
  <div className="absolute inset-0 overflow-hidden bg-slate-100">
    <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-100 via-white to-slate-100" />
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex flex-col items-center gap-2 text-slate-300">
        <InlineIcon name="Photo" size={32} />
      </div>
    </div>
  </div>
);

const ImageErrorState = () => (
  <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
    <div className="flex flex-col items-center gap-2 text-slate-400">
      <InlineIcon name="Photo" size={24} />
      <span className="text-[10px] font-semibold uppercase tracking-wider">Unavailable</span>
    </div>
  </div>
);

const VideoPlaceholder = ({ label = 'Video' }) => (
  <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
    <div className="flex flex-col items-center gap-3 text-white/90">
      <div className="rounded-full bg-white/15 p-4 backdrop-blur-md transition-transform hover:scale-105">
        <InlineIcon name="Play" size={20} className="text-white" />
      </div>
      <span className="text-xs font-semibold uppercase tracking-widest">{label}</span>
    </div>
  </div>
);

function buildMediaItems(space) {
  const video = space?.media?.video;
  const imagesArr = Array.isArray(space?.media?.images) ? space.media.images : [];
  const items = [];

  if (video?.url) {
    items.push({
      id: `video-${video.s3Key || 'main'}`,
      type: 'video',
      url: video.url,
      mimeType: video.mimeType || 'video/mp4',
      poster: video.poster || '',
      caption: video.caption || space?.name || 'Space video',
    });
  }

  imagesArr.forEach((img, idx) => {
    if (!img?.url) return;
    items.push({
      id: `img-${img._id || idx}`,
      type: 'image',
      url: img.url,
      alt: img.caption || img.altText || space?.name || `Image ${idx + 1}`,
    });
  });

  return items;
}

function useFullscreenLock(open, onClose, setSelectedIndex, mediaItemsLength) {
  const clampIndex = (index) => {
    if (index < 0) return mediaItemsLength - 1;
    if (index >= mediaItemsLength) return 0;
    return index;
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && mediaItemsLength > 1) {
        setSelectedIndex((prev) => clampIndex(prev - 1));
      }
      if (event.key === 'ArrowRight' && mediaItemsLength > 1) {
        setSelectedIndex((prev) => clampIndex(prev + 1));
      }
    };

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose, mediaItemsLength, setSelectedIndex]);
}

function MediaRenderer({
  item,
  spaceName,
  loadedMedia,
  erroredMedia,
  onLoaded,
  onErrored,
  mode = 'main',
  sizes = '100vw',
  fit = 'cover',
}) {
  const loaded = Boolean(loadedMedia[item.id]);
  const errored = Boolean(erroredMedia[item.id]);
  const objectFit = fit === 'contain' ? 'object-contain' : 'object-cover object-center';

  if (item.type === 'image') {
    return (
      <>
        {!loaded && !errored && <ImageSkeleton />}
        <Image
          key={`${item.id}-${item.url}-${mode}`}
          src={item.url}
          alt={item.alt || spaceName || 'image'}
          fill
          sizes={sizes}
          className={`${objectFit} transition-all duration-500 ease-out ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}
          priority={mode === 'main'}
          onLoadingComplete={() => onLoaded(item.id)}
          onError={() => onErrored(item.id)}
        />
        {errored && <ImageErrorState />}
      </>
    );
  }

  if (item.type === 'video') {
    return (
      <div className="absolute inset-0 bg-black">
        <video
          key={`${item.id}-${item.url}-${mode}`}
          controls
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-contain"
          poster={item.poster || undefined}
        >
          <source src={item.url} type={item.mimeType || 'video/mp4'} />
        </video>
        {!item.url ? <VideoPlaceholder label={item.caption || 'Video'} /> : null}
      </div>
    );
  }

  return <ImageErrorState />;
}

function GalleryCounter({ index, total }) {
  return (
    <div className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-900 shadow-lg backdrop-blur-md sm:bottom-4 sm:px-4 sm:py-2 sm:text-sm">
      {index + 1} / {total}
    </div>
  );
}

function PrevNextButtons({ onPrev, onNext }) {
  return (
    <>
      <button
        type="button"
        onClick={onPrev}
        className="group absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-white/90 text-slate-900 shadow-lg transition hover:scale-105 hover:bg-white sm:left-4 sm:h-12 sm:w-12"
        aria-label="Previous image"
      >
        <InlineIcon
          name="ChevronLeft"
          size={22}
          className="transition-transform group-hover:-translate-x-0.5"
        />
      </button>
      <button
        type="button"
        onClick={onNext}
        className="group absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-white/90 text-slate-900 shadow-lg transition hover:scale-105 hover:bg-white sm:right-4 sm:h-12 sm:w-12"
        aria-label="Next image"
      >
        <InlineIcon
          name="ChevronRight"
          size={22}
          className="transition-transform group-hover:translate-x-0.5"
        />
      </button>
    </>
  );
}

function MobileMainGallery({
  current,
  total,
  selectedIndex,
  setSelectedIndex,
  loadedMedia,
  erroredMedia,
  setLoadedMedia,
  setErroredMedia,
  spaceName,
  onOpenFullscreen,
  sizes,
  aspectClassName = 'aspect-[16/10] sm:aspect-[16/9]',
}) {
  const clampIndex = (index) => {
    if (index < 0) return total - 1;
    if (index >= total) return 0;
    return index;
  };

  return (
    <div className="relative overflow-hidden rounded-[5px] bg-slate-100 shadow-sm ring-1 ring-black/5">
      <div className={`relative w-full ${aspectClassName}`}>
        <MediaRenderer
          item={current}
          spaceName={spaceName}
          loadedMedia={loadedMedia}
          erroredMedia={erroredMedia}
          onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
          onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
          mode="main"
          sizes={sizes}
          fit="cover"
        />

        {total > 1 ? (
          <PrevNextButtons
            onPrev={() => setSelectedIndex((prev) => clampIndex(prev - 1))}
            onNext={() => setSelectedIndex((prev) => clampIndex(prev + 1))}
          />
        ) : null}

        <button
          type="button"
          onClick={onOpenFullscreen}
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/90 text-slate-900 shadow-lg transition hover:scale-105 hover:bg-white sm:right-4 sm:top-4 sm:h-10 sm:w-10"
          aria-label="Open fullscreen"
        >
          <InlineIcon name="Expand" size={16} />
        </button>

        <GalleryCounter index={selectedIndex} total={total} />
      </div>
    </div>
  );
}

function ThumbCard({
  item,
  index,
  selectedIndex,
  setSelectedIndex,
  loadedMedia,
  erroredMedia,
  setLoadedMedia,
  setErroredMedia,
  spaceName,
  sizes,
  aspectClassName = 'aspect-[4/3]',
}) {
  const isSelected = index === selectedIndex;

  return (
    <button
      type="button"
      onClick={() => setSelectedIndex(index)}
      className={`relative overflow-hidden rounded-[5px] ring-1 ring-black/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
        isSelected ? 'ring-2 ring-slate-900 ring-offset-2' : 'opacity-80 hover:opacity-100'
      }`}
    >
      <div className={`relative w-full ${aspectClassName}`}>
        <MediaRenderer
          item={item}
          spaceName={spaceName}
          loadedMedia={loadedMedia}
          erroredMedia={erroredMedia}
          onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
          onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
          mode="thumb"
          sizes={sizes}
          fit="cover"
        />
      </div>
    </button>
  );
}

function ViewAllTile({ count, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative overflow-hidden rounded-[5px] bg-slate-950 text-white ring-1 ring-black/5 transition duration-300 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-lg"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.10),transparent_45%)]" />
      <div className="relative flex h-full min-h-[110px] flex-col items-center justify-center px-3 text-center sm:min-h-[120px] lg:min-h-0">
        <div className="mb-2 grid h-10 w-10 place-items-center rounded-full bg-white/10">
          <InlineIcon name="Photo" size={20} className="text-white" />
        </div>
        <p className="text-sm font-semibold tracking-wide">View all {count} photos</p>
      </div>
    </button>
  );
}

function FullscreenViewer({
  open,
  space,
  current,
  mediaItems,
  selectedIndex,
  setSelectedIndex,
  loadedMedia,
  erroredMedia,
  setLoadedMedia,
  setErroredMedia,
  onClose,
}) {
  useFullscreenLock(open, onClose, setSelectedIndex, mediaItems.length);

  const clampIndex = (index) => {
    if (index < 0) return mediaItems.length - 1;
    if (index >= mediaItems.length) return 0;
    return index;
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[2000] overflow-hidden bg-slate-950">
      <div className="flex h-[100dvh] flex-col">
        <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/90 px-4 py-4 backdrop-blur-md sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/55">
              Gallery
            </p>
            <h3 className="truncate text-lg font-semibold text-white sm:text-xl">
              {space?.name || 'Space'}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/10"
            aria-label="Close fullscreen"
          >
            <InlineIcon name="Close" size={22} />
          </button>
        </div>

        <div className="relative flex-1 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.20),transparent_30%),radial-gradient(circle_at_bottom,rgba(14,165,233,0.16),transparent_30%)]" />
          <div className="relative flex h-full items-center justify-center overflow-y-auto overflow-x-hidden overscroll-contain p-0 sm:p-6">
            <div className="relative h-full w-full max-w-[1400px] overflow-hidden rounded-none border-0 bg-black sm:h-auto sm:rounded-[28px] sm:border sm:border-white/10 sm:shadow-[0_30px_100px_rgba(0,0,0,0.45)]">
              <div className="relative h-[100dvh] w-full sm:h-auto sm:aspect-[16/9]">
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

              {mediaItems.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((prev) => clampIndex(prev - 1))}
                    className="group absolute left-3 top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white shadow-2xl backdrop-blur-md transition hover:scale-105 hover:bg-white/20 sm:left-6 sm:h-16 sm:w-16"
                    aria-label="Previous image"
                  >
                    <InlineIcon
                      name="ChevronLeft"
                      size={28}
                      className="transition-transform group-hover:-translate-x-0.5"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedIndex((prev) => clampIndex(prev + 1))}
                    className="group absolute right-3 top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white shadow-2xl backdrop-blur-md transition hover:scale-105 hover:bg-white/20 sm:right-6 sm:h-16 sm:w-16"
                    aria-label="Next image"
                  >
                    <InlineIcon
                      name="ChevronRight"
                      size={28}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </button>
                </>
              ) : null}

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-md">
                {selectedIndex + 1} / {mediaItems.length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PrivateOfficeImageGallery({ space }) {
  const mediaItems = useMemo(() => buildMediaItems(space), [space]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadedMedia, setLoadedMedia] = useState({});
  const [erroredMedia, setErroredMedia] = useState({});

  const mediaSignature = useMemo(
    () => mediaItems.map((item) => `${item.id}:${item.url}:${item.poster || ''}`).join('|'),
    [mediaItems]
  );

  useEffect(() => {
    setSelectedIndex(0);
    setLoadedMedia({});
    setErroredMedia({});
  }, [mediaSignature]);

  if (!mediaItems.length) return null;

  const current = mediaItems[selectedIndex];
  const badgeText =
    space?.badge || (space?.isPopular ? 'Popular' : space?.featured ? 'Featured' : '');
  const rightRailItems = mediaItems.slice(1, 3);
  const hasCTA = mediaItems.length > 1;

  return (
    <>
      <section className="mx-auto w-full max-w-[1440px]">
        <div className="grid gap-3 lg:grid-cols-[3fr_1fr] lg:h-[60vh] lg:min-h-[460px] lg:max-h-[640px]">
          <div className="group relative overflow-hidden md:rounded-[5px] lg:rounded-[5px] sm:rounded-[0px] bg-slate-100 shadow-sm ring-1 ring-black/5 lg:h-full">
            <div className="relative aspect-[16/10] w-full sm:aspect-[16/9] lg:h-full lg:aspect-auto">
              <div className="absolute inset-0 bg-gradient-to-t from-black/18 via-transparent to-transparent" />

              {badgeText ? (
                <div className="absolute left-4 top-4 z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-lg backdrop-blur-md">
                    <InlineIcon name="Star" size={14} className="text-amber-500" />
                    {badgeText}
                  </span>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/90 text-slate-900 shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-white"
                aria-label="Open fullscreen"
              >
                <InlineIcon name="Expand" size={18} />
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

              <GalleryCounter index={selectedIndex} total={mediaItems.length} />
            </div>
          </div>

          <div className="hidden lg:grid lg:grid-cols-1 lg:grid-rows-3 lg:gap-3">
            {rightRailItems.map((item) => {
              const realIndex = mediaItems.indexOf(item);
              return (
                <ThumbCard
                  key={item.id}
                  item={item}
                  index={realIndex}
                  selectedIndex={selectedIndex}
                  setSelectedIndex={setSelectedIndex}
                  loadedMedia={loadedMedia}
                  erroredMedia={erroredMedia}
                  setLoadedMedia={setLoadedMedia}
                  setErroredMedia={setErroredMedia}
                  spaceName={space?.name}
                  sizes="25vw"
                  aspectClassName="aspect-[4/3]"
                />
              );
            })}

            {hasCTA ? (
              <ViewAllTile count={mediaItems.length} onClick={() => setIsFullscreen(true)} />
            ) : null}
          </div>
        </div>
      </section>

      <div className="lg:hidden mt-0" aria-hidden="true" />

      <FullscreenViewer
        open={isFullscreen}
        space={space}
        current={current}
        mediaItems={mediaItems}
        selectedIndex={selectedIndex}
        setSelectedIndex={setSelectedIndex}
        loadedMedia={loadedMedia}
        erroredMedia={erroredMedia}
        setLoadedMedia={setLoadedMedia}
        setErroredMedia={setErroredMedia}
        onClose={() => setIsFullscreen(false)}
      />
    </>
  );
}

function CoworkingImageGallery({ space }) {
  const mediaItems = useMemo(() => buildMediaItems(space), [space]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadedMedia, setLoadedMedia] = useState({});
  const [erroredMedia, setErroredMedia] = useState({});

  const mediaSignature = useMemo(
    () => mediaItems.map((item) => `${item.id}:${item.url}:${item.poster || ''}`).join('|'),
    [mediaItems]
  );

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
  const desktopHeroItems = mediaItems.slice(0, 5);
  const primaryDesktopItem = desktopHeroItems[0];
  const secondaryDesktopItems = desktopHeroItems.slice(1, 5);
  const remainingCount = Math.max(mediaItems.length - 5, 0);

  return (
    <>
      <section className="space-y-4">
        <div className="lg:hidden">
          <div className="relative overflow-hidden rounded-[5px] bg-slate-100 shadow-sm ring-1 ring-black/5">
            <div className="relative aspect-[16/10] w-full sm:aspect-[16/9]">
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

              <PrevNextButtons
                onPrev={() => setSelectedIndex((prev) => clampIndex(prev - 1))}
                onNext={() => setSelectedIndex((prev) => clampIndex(prev + 1))}
              />

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/90 text-slate-900 shadow-lg transition hover:scale-105 hover:bg-white sm:right-4 sm:top-4 sm:h-10 sm:w-10"
                aria-label="Open fullscreen"
              >
                <InlineIcon name="Expand" size={16} />
              </button>

              <GalleryCounter index={selectedIndex} total={mediaItems.length} />
            </div>
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-black/5">
            <div className="grid h-[440px] grid-cols-[2fr_1fr] gap-2 bg-white p-0 xl:h-[500px]">
              <button
                type="button"
                onClick={() => {
                  setSelectedIndex(0);
                  setIsFullscreen(true);
                }}
                className="group relative h-full overflow-hidden rounded-l-[24px] bg-slate-100 text-left"
                aria-label="Open gallery"
              >
                <div className="absolute inset-0 transition duration-500 group-hover:scale-[1.02]">
                  <MediaRenderer
                    item={primaryDesktopItem}
                    spaceName={space?.name}
                    loadedMedia={loadedMedia}
                    erroredMedia={erroredMedia}
                    onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
                    onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
                    mode="main"
                    sizes="(max-width: 1280px) 66vw, 56vw"
                    fit="cover"
                  />
                </div>
              </button>

              <div className="grid h-full grid-cols-2 grid-rows-2 gap-2">
                {secondaryDesktopItems.map((item, index) => {
                  const realIndex = mediaItems.indexOf(item);
                  const isLastTile = index === secondaryDesktopItems.length - 1;
                  const showOverlayAction = isLastTile && mediaItems.length > 4;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedIndex(realIndex);
                        setIsFullscreen(true);
                      }}
                      className={`group relative overflow-hidden bg-slate-100 text-left ${
                        index === 1 ? 'rounded-tr-[24px]' : ''
                      } ${index >= 2 ? 'rounded-br-[0px]' : ''} ${
                        index === 3 || secondaryDesktopItems.length === 1 ? 'rounded-br-[24px]' : ''
                      }`}
                      aria-label={`Open photo ${realIndex + 1}`}
                    >
                      <div className="absolute inset-0 transition duration-500 group-hover:scale-[1.03]">
                        <MediaRenderer
                          item={item}
                          spaceName={space?.name}
                          loadedMedia={loadedMedia}
                          erroredMedia={erroredMedia}
                          onLoaded={(id) => setLoadedMedia((prev) => ({ ...prev, [id]: true }))}
                          onErrored={(id) => setErroredMedia((prev) => ({ ...prev, [id]: true }))}
                          mode="thumb"
                          sizes="22vw"
                          fit="cover"
                        />
                      </div>

                      {showOverlayAction ? <div className="absolute inset-0 bg-black/15" /> : null}

                      {showOverlayAction ? (
                        <div className="absolute bottom-4 right-4">
                          <span className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg transition group-hover:shadow-xl">
                            <InlineIcon name="Photo" size={16} />
                            Show all photos{remainingCount > 0 ? ` (${mediaItems.length})` : ''}
                          </span>
                        </div>
                      ) : null}
                    </button>
                  );
                })}

                {secondaryDesktopItems.length < 4
                  ? Array.from({ length: 4 - secondaryDesktopItems.length }).map(
                      (_, fillerIndex) => (
                        <div
                          key={`gallery-filler-${fillerIndex}`}
                          className={`relative overflow-hidden bg-slate-100 ${
                            secondaryDesktopItems.length + fillerIndex === 1
                              ? 'rounded-tr-[24px]'
                              : ''
                          } ${
                            secondaryDesktopItems.length + fillerIndex === 3
                              ? 'rounded-br-[24px]'
                              : ''
                          }`}
                        />
                      )
                    )
                  : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <FullscreenViewer
        open={isFullscreen}
        space={space}
        current={current}
        mediaItems={mediaItems}
        selectedIndex={selectedIndex}
        setSelectedIndex={setSelectedIndex}
        loadedMedia={loadedMedia}
        erroredMedia={erroredMedia}
        setLoadedMedia={setLoadedMedia}
        setErroredMedia={setErroredMedia}
        onClose={() => setIsFullscreen(false)}
      />
    </>
  );
}

export default function ImageGallery({ space, variant, useCompactGallery = false }) {
  const premiumGalleryVariants = [
    'private_office',
    'managed_office',
    'coworking_long_term',
    'virtual_office',
  ];

  const isPremiumGallery = premiumGalleryVariants.includes(variant);

  if (useCompactGallery) {
    return <CoworkingImageGallery space={space} />;
  }

  if (isPremiumGallery) {
    return <PrivateOfficeImageGallery space={space} />;
  }

  return <CoworkingImageGallery space={space} />;
}
