'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, ImageOff, MessageCircleMore, ShoppingCart, X } from 'lucide-react';
import ShopAddonQuantityControl from './ShopAddonQuantityControl';

const MODE_TABS = [
  { value: 'all', label: 'All' },
  { value: 'service', label: 'Services' },
  { value: 'shop', label: 'Shop' },
];

const SERVICE_CATEGORIES = ['compliance', 'legal', 'finance', 'marketing'];
const SHOP_CATEGORIES = ['food', 'beverage', 'merchandise', 'stationery'];

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

function normalizeArray(value) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function capitalizeWords(value) {
  if (!value) return 'Other';
  return String(value)
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStorageAssetHost() {
  const configuredHost =
    process.env.NEXT_PUBLIC_ASSET_HOST ||
    process.env.NEXT_PUBLIC_S3_HOSTNAME ||
    process.env.NEXT_PUBLIC_MEDIA_HOST ||
    'my-app-images-0565.s3.eu-north-1.amazonaws.com';

  return String(configuredHost || '')
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '')
    .trim();
}

function buildStorageUrlFromKey(key) {
  const cleanKey = String(key || '')
    .trim()
    .replace(/^\/+/, '');
  const host = getStorageAssetHost();

  if (!cleanKey || !host) return '';

  const encodedKey = cleanKey
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  return `https://${host}/${encodedKey}`;
}

function getImageCandidates(image) {
  if (!image) return [];

  const raw = [
    image.url,
    image.previewUrl,
    image.signedUrl,
    image.imageUrl,
    image.src,
    buildStorageUrlFromKey(image.s3Key || image.key),
  ].filter(Boolean);

  const base = String(process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000/api').replace(
    /\/api\/?$/,
    ''
  );

  return Array.from(
    new Set(
      raw
        .map((value) => {
          const clean = String(value || '').trim();
          if (!clean) return '';
          if (/^(https?:|blob:|data:)/i.test(clean)) return clean;
          return `${base}/${clean.replace(/^\/+/, '')}`;
        })
        .filter(Boolean)
    )
  );
}

function getImageUrl(image) {
  return getImageCandidates(image)[0] || '';
}

function getAddonImages(addon) {
  return normalizeArray(addon?.images)
    .map((image) => getImageUrl(image))
    .filter(Boolean);
}

function getAddonDedupKey(addon) {
  const title = String(addon?.title || addon?.name || '').trim().toLowerCase();
  const type = String(addon?.type || '').trim().toLowerCase();
  const category = String(addon?.category || '').trim().toLowerCase();
  const currency = String(addon?.currency || 'INR').trim().toUpperCase();
  const price = Number(addon?.price || addon?.unitPrice || 0);
  const stock = addon?.stock === null || addon?.stock === undefined ? 'na' : Number(addon.stock || 0);
  return [title, type, category, currency, price, stock].join('::');
}

function dedupeAddons(addons = []) {
  const map = new Map();

  normalizeArray(addons).forEach((addon) => {
    const key = getAddonDedupKey(addon);
    const current = map.get(key);

    if (!current) {
      map.set(key, addon);
      return;
    }

    const currentImages = getAddonImages(current).length;
    const nextImages = getAddonImages(addon).length;
    const currentUpdated = new Date(current?.updatedAt || current?.createdAt || 0).getTime() || 0;
    const nextUpdated = new Date(addon?.updatedAt || addon?.createdAt || 0).getTime() || 0;

    if (nextImages > currentImages || (nextImages === currentImages && nextUpdated > currentUpdated)) {
      map.set(key, addon);
    }
  });

  return Array.from(map.values());
}

function formatPrice(value, currency = 'INR') {
  if (value === null || value === undefined || value === '') return 'Rs. 0';
  const symbol = currency === 'INR' ? 'Rs.' : currency;
  return `${symbol} ${Number(value || 0).toLocaleString('en-IN')}`;
}

function getAddonStock(addon) {
  const raw = Number(addon?.stock);
  return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : null;
}

function getAddonColumnCount() {
  if (typeof window === 'undefined') return 2;
  if (window.innerWidth >= 1536) return 5;
  if (window.innerWidth >= 1280) return 4;
  if (window.innerWidth >= 768) return 3;
  return 2;
}

function EmptyState({ title }) {
  return (
    <div className="rounded-[24px] border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <ImageOff className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-lg font-semibold text-slate-900">{title}</h3>
    </div>
  );
}

function AddonDetailsModal({
  addon,
  open,
  onClose,
  onPrimaryAction,
  onIncrease,
  onDecrease,
  selectedQuantity = 0,
  disabled,
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (!open) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, open]);

  useEffect(() => {
    if (!open) return;
    setActiveImageIndex(0);
  }, [open, addon?._id]);

  if (!open || !addon) return null;

  const images = getAddonImages(addon);
  const imageUrl = images[activeImageIndex] || images[0] || '';
  const categoryLabel = capitalizeWords(addon?.category);
  const stock = getAddonStock(addon);
  const outOfStock = addon?.type === 'shop' && stock === 0;
  const canIncrease = addon?.type === 'shop' && (stock === null || selectedQuantity < stock);

  return (
    <div className="fixed inset-0 z-[130]">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close add-on details"
      />

      <div className="absolute inset-x-0 bottom-0 top-[88px] overflow-y-auto px-3 pb-3 sm:top-[104px] sm:px-6 sm:pb-6">
        <div className="flex min-h-full items-start justify-center sm:items-center">
          <div className="relative flex w-full max-w-[1080px] flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:max-h-[calc(100vh-136px)]">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-5">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold text-slate-900">
                  {addon.title || 'Add-on'}
                </h3>
                <p className="text-sm text-slate-500">
                  {formatPrice(addon.price, addon.currency || 'INR')}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close details"
                autoFocus
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-5">
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
                <div className="space-y-3">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={addon.title || 'Add-on'}
                        fill
                        sizes="(max-width: 1024px) 100vw, 60vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <ImageOff className="h-8 w-8" />
                      </div>
                    )}
                  </div>

                  {images.length > 1 ? (
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {images.slice(0, 5).map((url, index) => (
                        <button
                          key={`${addon?._id || 'addon'}-${index}`}
                          type="button"
                          onClick={() => setActiveImageIndex(index)}
                          className={`relative aspect-[4/3] overflow-hidden rounded-xl border transition ${
                            index === activeImageIndex
                              ? 'border-slate-900 ring-2 ring-slate-900/10'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <Image
                            src={url}
                            alt={`${addon.title || 'Add-on'} ${index + 1}`}
                            fill
                            sizes="160px"
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700">
                      {addon?.type === 'shop' ? 'Shop' : 'Service'}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600">
                      {categoryLabel}
                    </span>
                  </div>

                  {addon?.description ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                      <p className="text-sm leading-6 text-slate-600">{addon.description}</p>
                    </div>
                  ) : null}

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <h4 className="text-sm font-semibold text-slate-900">Pricing</h4>
                    <div className="mt-3 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-500">Price</span>
                      <span className="font-semibold text-slate-900">
                        {formatPrice(addon.price, addon.currency || 'INR')}
                      </span>
                    </div>
                    {addon?.type === 'shop' && stock !== null ? (
                      <div className="mt-2 flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-500">Available stock</span>
                        <span className="font-semibold text-slate-900">{stock}</span>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-2 border-t border-slate-200 pt-2 sm:flex-row">
                    {addon?.type === 'shop' ? (
                      selectedQuantity > 0 ? (
                        <ShopAddonQuantityControl
                          quantity={selectedQuantity}
                          onDecrease={() => onDecrease?.(addon)}
                          onIncrease={() => onIncrease?.(addon)}
                          disableDecrease={disabled}
                          disableIncrease={disabled || !canIncrease}
                          className="w-full justify-between border-slate-200 bg-white text-slate-800"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => onPrimaryAction?.(addon)}
                          disabled={disabled || outOfStock}
                          className={cn(
                            'inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition',
                            disabled || outOfStock
                              ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                              : 'bg-slate-900 text-white hover:bg-slate-800'
                          )}
                        >
                          <ShoppingCart className="h-4 w-4" />
                          {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => onPrimaryAction?.(addon)}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                      >
                        <MessageCircleMore className="h-4 w-4" />
                        Enquire
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddonCard({
  addon,
  onOpenDetails,
  onPrimaryAction,
  onIncrease,
  onDecrease,
  index,
  disabled,
  selected,
  quantity = 0,
}) {
  const imageUrl = getAddonImages(addon)[0] || '';
  const categoryLabel = capitalizeWords(addon?.category);
  const isShop = String(addon?.type || '').toLowerCase() === 'shop';
  const stock = getAddonStock(addon);
  const outOfStock = isShop && stock === 0;
  const canIncrease = !isShop || stock === null || quantity < stock;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.28, delay: index * 0.02 }}
      className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm transition duration-200 hover:border-slate-300 hover:shadow-md"
    >
      <div
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetails(addon)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpenDetails(addon);
          }
        }}
        aria-label={`View details for ${addon.title || 'Add-on'}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={addon.title || 'Add-on'}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1440px) 20vw, 16vw"
              className="object-cover transition duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">
              <ImageOff className="h-8 w-8" />
            </div>
          )}

          <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm">
            {categoryLabel}
          </span>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpenDetails(addon);
            }}
            className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm transition hover:bg-white"
            aria-label={`View details for ${addon.title || 'Add-on'}`}
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2 p-3">
          <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 sm:text-[15px]">
            {addon.title || 'Untitled add-on'}
          </h3>
          <div className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">
              {formatPrice(addon.price, addon.currency || 'INR')}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-auto border-t border-slate-100 px-3 py-3">
        {isShop ? (
          quantity > 0 ? (
            <ShopAddonQuantityControl
              quantity={quantity}
              onDecrease={() => onDecrease?.(addon)}
              onIncrease={() => onIncrease?.(addon)}
              disableDecrease={disabled}
              disableIncrease={disabled || !canIncrease}
              className="w-full justify-between"
              compact
            />
          ) : (
            <button
              type="button"
              onClick={() => onPrimaryAction(addon)}
              disabled={disabled || outOfStock}
              className={cn(
                'inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition',
                disabled || outOfStock
                  ? 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              )}
            >
              <ShoppingCart className="h-4 w-4" />
              {outOfStock ? 'Out of Stock' : 'Add'}
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={() => onPrimaryAction(addon)}
            className="inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <MessageCircleMore className="h-4 w-4" />
            Enquire
          </button>
        )}
      </div>
    </motion.article>
  );
}

export default function AddonsSection({
  space,
  spaceType,
  role,
  variant,
  onEnquire,
  onShopAdd,
  onShopIncrease,
  onShopDecrease,
  selectedResource = null,
  selectedAddonIds = [],
  selectedAddonQuantities = {},
  allowAddonWithoutResource = false,
  hasActiveAddonOnlySelection = false,
  availabilityReady = false,
}) {
  const [mode, setMode] = useState('all');
  const [serviceCategory, setServiceCategory] = useState('all');
  const [shopCategory, setShopCategory] = useState('all');
  const [selectedAddon, setSelectedAddon] = useState(null);
  const [columnCount, setColumnCount] = useState(2);
  const [visibleCount, setVisibleCount] = useState(0);
  const loadMoreRef = useRef(null);

  const addons = useMemo(() => {
    const list = Array.isArray(space?.addons) ? space.addons : [];
    return dedupeAddons(list).filter((addon) => addon?.isActive !== false);
  }, [space?.addons]);

  const serviceItems = useMemo(
    () => addons.filter((addon) => String(addon?.type || '').toLowerCase() === 'service'),
    [addons]
  );

  const shopItems = useMemo(
    () => addons.filter((addon) => String(addon?.type || '').toLowerCase() === 'shop'),
    [addons]
  );

  useEffect(() => {
    setMode('all');
    setServiceCategory('all');
    setShopCategory('all');
    setSelectedAddon(null);
  }, [space?._id]);

  const serviceCategories = useMemo(() => {
    const present = new Set(
      serviceItems.map((item) => String(item?.category || '').trim()).filter(Boolean)
    );
    return SERVICE_CATEGORIES.filter((category) => present.has(category)).concat(
      Array.from(present).filter((category) => !SERVICE_CATEGORIES.includes(category))
    );
  }, [serviceItems]);

  const shopCategories = useMemo(() => {
    const present = new Set(
      shopItems.map((item) => String(item?.category || '').trim()).filter(Boolean)
    );
    return SHOP_CATEGORIES.filter((category) => present.has(category)).concat(
      Array.from(present).filter((category) => !SHOP_CATEGORIES.includes(category))
    );
  }, [shopItems]);

  const visibleItems = useMemo(() => {
    if (mode === 'service') {
      return serviceCategory === 'all'
        ? serviceItems
        : serviceItems.filter((item) => String(item?.category || '') === serviceCategory);
    }

    if (mode === 'shop') {
      return shopCategory === 'all'
        ? shopItems
        : shopItems.filter((item) => String(item?.category || '') === shopCategory);
    }

    return addons;
  }, [addons, mode, serviceCategory, serviceItems, shopCategory, shopItems]);

  useEffect(() => {
    const updateColumnCount = () => {
      setColumnCount(getAddonColumnCount());
    };

    updateColumnCount();
    window.addEventListener('resize', updateColumnCount);

    return () => {
      window.removeEventListener('resize', updateColumnCount);
    };
  }, []);

  useEffect(() => {
    const initialCount = Math.max(columnCount * 2, columnCount);
    setVisibleCount(Math.min(visibleItems.length, initialCount));
  }, [columnCount, visibleItems.length, mode, serviceCategory, shopCategory]);

  useEffect(() => {
    if (!visibleItems.length) return undefined;

    const sentinel = loadMoreRef.current;
    if (!sentinel) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry?.isIntersecting) return;

        setVisibleCount((current) => {
          if (current >= visibleItems.length) return current;
          return Math.min(visibleItems.length, current + columnCount * 2);
        });
      },
      {
        root: null,
        rootMargin: '240px 0px',
        threshold: 0.01,
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [columnCount, visibleItems.length]);

  const renderedItems = useMemo(() => {
    return visibleItems.slice(0, visibleCount || columnCount * 2);
  }, [columnCount, visibleCount, visibleItems]);

  const selectedAddonIdSet = useMemo(
    () => new Set((Array.isArray(selectedAddonIds) ? selectedAddonIds : []).map((value) => String(value))),
    [selectedAddonIds]
  );
  const selectedQuantityMap = useMemo(() => selectedAddonQuantities || {}, [selectedAddonQuantities]);

  const handlePrimaryAction = (addon) => {
    if (!addon) return;

    if (String(addon?.type || '').toLowerCase() === 'shop') {
      if (!selectedResource && !allowAddonWithoutResource) return;
      if (typeof onShopAdd === 'function') {
        onShopAdd(addon);
      }
      return;
    }

    onEnquire?.(addon);
  };

  if (!addons.length) {
    return <EmptyState title="No add-ons available" />;
  }

  return (
    <>
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {MODE_TABS.map((tab) => {
            const active = mode === tab.value;

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setMode(tab.value)}
                className={cn(
                  'rounded-full border px-4 py-2 text-sm font-medium transition',
                  active
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {!selectedResource && !allowAddonWithoutResource ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600">
            Select a resource first to add shop items to this bundle.
          </div>
        ) : null}

        {allowAddonWithoutResource && hasActiveAddonOnlySelection && !availabilityReady ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            Add-ons selected. Choose an availability slot to continue with this employee booking.
          </div>
        ) : null}

        {mode === 'service' && serviceCategories.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setServiceCategory('all')}
              className={cn(
                'rounded-full border px-3 py-1.5 text-sm font-medium transition',
                serviceCategory === 'all'
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
              )}
            >
              All
            </button>

            {serviceCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setServiceCategory(category)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-sm font-medium transition',
                  serviceCategory === category
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                )}
              >
                {capitalizeWords(category)}
              </button>
            ))}
          </div>
        ) : null}

        {mode === 'shop' && shopCategories.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShopCategory('all')}
              className={cn(
                'rounded-full border px-3 py-1.5 text-sm font-medium transition',
                shopCategory === 'all'
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
              )}
            >
              All
            </button>

            {shopCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setShopCategory(category)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-sm font-medium transition',
                  shopCategory === category
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                )}
              >
                {capitalizeWords(category)}
              </button>
            ))}
          </div>
        ) : null}

        {visibleItems.length === 0 ? (
          <EmptyState title="No add-ons found" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              <AnimatePresence mode="popLayout">
                {renderedItems.map((addon, index) => (
                  <AddonCard
                    key={addon._id || addon.id || `${addon.title}-${index}`}
                    addon={addon}
                    index={index}
                    onOpenDetails={setSelectedAddon}
                    onPrimaryAction={handlePrimaryAction}
                    onIncrease={onShopIncrease}
                    onDecrease={onShopDecrease}
                    disabled={!selectedResource && !allowAddonWithoutResource}
                    selected={selectedAddonIdSet.has(String(addon._id || addon.id || ''))}
                    quantity={Number(
                      selectedQuantityMap[String(addon._id || addon.id || '')] || 0
                    )}
                  />
                ))}
              </AnimatePresence>
            </div>

            {visibleCount < visibleItems.length ? (
              <div ref={loadMoreRef} className="h-4 w-full" aria-hidden="true" />
            ) : null}
          </>
        )}
      </section>

      <AddonDetailsModal
        addon={selectedAddon}
        open={Boolean(selectedAddon)}
        onClose={() => setSelectedAddon(null)}
        onPrimaryAction={(addon) => {
          handlePrimaryAction(addon);
        }}
        onIncrease={onShopIncrease}
        onDecrease={onShopDecrease}
        selectedQuantity={Number(
          selectedQuantityMap[String(selectedAddon?._id || selectedAddon?.id || '')] || 0
        )}
        disabled={!selectedResource && !allowAddonWithoutResource}
      />
    </>
  );
}
