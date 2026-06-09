'use client';

import React, { useState, useEffect } from 'react';
import Image, { ImageProps } from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { PhotoIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface AppImageProps extends Omit<Partial<ImageProps>, 'src' | 'alt'> {
  src: string;
  alt: string;
  fallbackSrc?: string;
  aspectRatio?: 'square' | 'video' | 'portrait' | 'wide' | 'auto';
  containerClassName?: string;
}

const ASPECT_RATIOS = {
  square: 'aspect-square',
  video: 'aspect-video',
  portrait: 'aspect-[3/4]',
  wide: 'aspect-[21/9]',
  auto: 'aspect-auto',
};

const Shimmer = () => (
  <div className="absolute inset-0 overflow-hidden bg-slate-200 dark:bg-slate-800">
    <motion.div
      initial={{ translateX: '-100%' }}
      animate={{ translateX: '100%' }}
      transition={{
        repeat: Infinity,
        duration: 1.5,
        ease: 'linear',
      }}
      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
    />
    <div className="flex h-full w-full items-center justify-center">
      <PhotoIcon className="h-10 w-10 text-slate-300 dark:text-slate-700" />
    </div>
  </div>
);

const ErrorState = () => (
  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400 dark:bg-slate-900">
    <ExclamationTriangleIcon className="h-8 w-8 opacity-50" />
    <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Failed to load</span>
  </div>
);

function AppImage({
  src,
  alt,
  width,
  height,
  className = '',
  containerClassName = '',
  priority = false,
  quality = 85,
  fill = false,
  aspectRatio = 'auto',
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  fallbackSrc = '/assets/images/no_image.png',
  onClick,
  ...props
}: AppImageProps) {
  const [imageSrc, setImageSrc] = useState(src);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  // Sync internal state if src prop changes
  useEffect(() => {
    setImageSrc(src);
    setStatus('loading');
  }, [src]);

  const handleLoad = () => setStatus('loaded');
  const handleError = () => {
    if (imageSrc !== fallbackSrc) {
      setImageSrc(fallbackSrc);
    } else {
      setStatus('error');
    }
  };

  const isTransientSource =
    imageSrc.startsWith('blob:') || imageSrc.startsWith('data:');

  return (
    <div 
      className={`group relative overflow-hidden transition-all duration-500 ${ASPECT_RATIOS[aspectRatio]} ${containerClassName}`}
      style={!fill && !ASPECT_RATIOS[aspectRatio] ? { width, height } : {}}
      onClick={onClick}
    >
      {/* Loading & Error Overlays */}
      <AnimatePresence>
        {status === 'loading' && (
          <motion.div 
            initial={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="absolute inset-0 z-10"
          >
            <Shimmer />
          </motion.div>
        )}
        {status === 'error' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="absolute inset-0 z-10"
          >
            <ErrorState />
          </motion.div>
        )}
      </AnimatePresence>

      {/* The Image */}
      <motion.div
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ 
          opacity: status === 'loaded' ? 1 : 0, 
          scale: status === 'loaded' ? 1 : 1.05 
        }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="h-full w-full"
      >
        {isTransientSource ? (
          <img
            src={imageSrc}
            alt={alt}
            className={`h-full w-full object-cover ${className} ${onClick ? 'cursor-pointer hover:brightness-100 transition-all' : ''}`}
            onLoad={handleLoad}
            onError={handleError}
            {...(props as any)}
          />
        ) : (
          <Image
            src={imageSrc}
            alt={alt}
            width={!fill ? (width as number) || 800 : undefined}
            height={!fill ? (height as number) || 600 : undefined}
            fill={fill}
            sizes={sizes}
            priority={priority}
            quality={quality}
            unoptimized={props.unoptimized}
            className={`object-cover ${className} ${onClick ? 'cursor-pointer hover:brightness-90 transition-all' : ''}`}
            onLoad={handleLoad}
            onError={handleError}
            {...props}
          />
        )}
      </motion.div>

      {/* Subtle Overlay on Hover if clickable */}
      {onClick && status === 'loaded' && (
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
      )}
    </div>
  );
}

export default AppImage;
