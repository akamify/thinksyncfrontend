"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import { useSpaceStore } from "../../../store/useSpaceStore";

const MODE_TABS = [
  { value: "all", label: "All" },
  { value: "service", label: "Services" },
  { value: "shop", label: "Shop" },
];

const SERVICE_CATEGORIES = ["legal", "finance", "marketing", "compliance"];
const SHOP_CATEGORIES = ["food", "beverage", "merchandise", "stationery"];

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

function formatPrice(value, currency = "₹") {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (Number.isNaN(num)) return null;
  return `${currency} ${num.toLocaleString("en-IN")}`;
}

function capitalizeWords(value) {
  if (!value) return "Other";
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeArray(value) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function getStorageAssetHost() {
  const configuredHost =
    process.env.NEXT_PUBLIC_ASSET_HOST ||
    process.env.NEXT_PUBLIC_S3_HOSTNAME ||
    process.env.NEXT_PUBLIC_MEDIA_HOST ||
    "my-app-images-0565.s3.eu-north-1.amazonaws.com";

  return String(configuredHost || "")
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "")
    .trim();
}

function buildStorageUrlFromKey(key) {
  const cleanKey = String(key || "").trim().replace(/^\/+/, "");
  const host = getStorageAssetHost();

  if (!cleanKey || !host) return "";

  const encodedKey = cleanKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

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

  const base = String(
    process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api",
  ).replace(/\/api\/?$/, "");

  return Array.from(
    new Set(
      raw
        .map((value) => {
          const clean = String(value || "").trim();
          if (!clean) return "";
          if (/^(https?:|blob:|data:)/i.test(clean)) return clean;
          return `${base}/${clean.replace(/^\/+/, "")}`;
        })
        .filter(Boolean),
    ),
  );
}

function getImageUrl(image) {
  return getImageCandidates(image)[0] || "";
}

function getAddonImage(addon) {
  const images = normalizeArray(addon?.images);
  return getImageUrl(images[0]);
}

function getAddonPrimaryImage(addon) {
  const images = normalizeArray(addon?.images);
  const primary =
    images.find((image) => image?.isPrimary && getImageUrl(image)) ||
    images.find((image) => getImageUrl(image)) ||
    null;

  return primary;
}

function GlassPill({ children, active = false, className = "", onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all backdrop-blur-md",
        active
          ? "border-indigo-300/60 bg-indigo-600 text-white shadow-lg shadow-indigo-200/30"
          : "border-slate-200/70 bg-white/70 text-slate-700 hover:bg-white",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Badge({ children, className = "" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md",
        className,
      )}
    >
      {children}
    </span>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-[28px] border border-dashed border-slate-200/80 bg-white/60 p-8 text-center shadow-sm backdrop-blur-xl">
      <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
        <ShoppingBag className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

function DetailRow({ label, value }) {
  if (value === null || value === undefined || value === "") return null;

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-white/90">
      <span className="text-white/55">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}

function AddonModal({ open, addon, onClose, onPrimaryAction, primaryLabel }) {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || !addon) return null;

  const images = normalizeArray(addon.images);
  const benefits = normalizeArray(addon.benefits);
  const tags = normalizeArray(addon.tags);
  const primaryImage = getAddonPrimaryImage(addon);
  const mainImage = getImageUrl(primaryImage);
  const secondaryImages = images
    .filter((image) => image !== primaryImage && getImageUrl(image))
    .slice(0, 4);

  const currency = addon.currency || "INR";
  const priceText = formatPrice(addon.price, currency);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[34px] border border-white/15 bg-white/10 shadow-2xl ring-1 ring-white/20 backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="sticky top-0 z-10 border-b border-white/10 bg-white/10 px-5 py-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <Badge className="border-white/15 bg-white/10 text-white">
                  {addon.type === "shop" ? "Shop" : "Service"}
                </Badge>
                <Badge className="border-indigo-200/30 bg-indigo-500/15 text-indigo-100">
                  {capitalizeWords(addon.category)}
                </Badge>
                {addon.isFeatured ? (
                  <Badge className="border-amber-200/30 bg-amber-500/15 text-amber-100">
                    Featured
                  </Badge>
                ) : null}
                {addon.isActive === false ? (
                  <Badge className="border-rose-200/30 bg-rose-500/15 text-rose-100">
                    Inactive
                  </Badge>
                ) : null}
              </div>

              <h2 className="mt-3 truncate text-2xl font-black tracking-tight text-white sm:text-3xl">
                {addon.title || "Addon"}
              </h2>
              <p className="mt-1 text-sm text-white/65">Full addon details</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-5">
            <div className="overflow-hidden rounded-[28px] border border-white/15 bg-white/10 shadow-[0_20px_60px_rgba(15,23,42,0.15)]">
              <div className="relative aspect-[16/10] bg-slate-900/20">
                {mainImage ? (
                  <Image
                    src={mainImage}
                    alt={addon.title || "Addon"}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-white/60">
                    No image available
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
              </div>

              {secondaryImages.length > 0 ? (
                <div className="grid grid-cols-4 gap-2 p-3">
                  {secondaryImages.map((img, idx) => {
                    const imgUrl = getImageUrl(img);

                    return (
                      <div
                        key={img?._id || img?.s3Key || img?.url || idx}
                        className="overflow-hidden rounded-2xl border border-white/10 bg-white/5"
                      >
                        <div className="relative h-20 w-full">
                          <Image
                            src={imgUrl}
                            alt={img?.caption || addon.title || "Addon image"}
                            fill
                            sizes="160px"
                            className="object-cover"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div className="rounded-[28px] border border-white/15 bg-white/10 p-5 text-white shadow-[0_20px_60px_rgba(15,23,42,0.12)] backdrop-blur-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                Description
              </p>
              <p className="mt-3 text-sm leading-7 text-white/80">
                {addon.description || "No description available."}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-[28px] border border-white/15 bg-white/10 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.12)] backdrop-blur-xl">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
                    Price
                  </p>
                  <div className="mt-2 text-3xl font-black tracking-tight text-white">
                    {priceText || "—"}
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
                    Currency
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {currency}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {addon?.gstPercentage !== null &&
                addon?.gstPercentage !== undefined &&
                addon?.gstPercentage !== "" ? (
                  <Badge className="border-sky-200/30 bg-sky-500/15 text-sky-100">
                    GST: {addon.gstPercentage}%
                  </Badge>
                ) : null}

                {addon?.sku ? (
                  <Badge className="border-white/15 bg-white/10 text-white">
                    SKU: {addon.sku}
                  </Badge>
                ) : null}

                {addon?.stock !== null &&
                addon?.stock !== undefined &&
                addon.type === "shop" ? (
                  <Badge className="border-violet-200/30 bg-violet-500/15 text-violet-100">
                    Stock: {addon.stock}
                  </Badge>
                ) : null}
              </div>
            </div>

            {benefits.length > 0 ? (
              <div className="rounded-[28px] border border-white/15 bg-white/10 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.12)] backdrop-blur-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
                  Benefits
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {benefits.map((b, idx) => (
                    <Badge
                      key={`${addon?._id || "addon"}-benefit-${idx}`}
                      className="border-emerald-200/30 bg-emerald-500/15 text-emerald-100"
                    >
                      {b?.title || b}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}

            {tags.length > 0 ? (
              <div className="rounded-[28px] border border-white/15 bg-white/10 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.12)] backdrop-blur-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
                  Tags
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {tags.map((tag, idx) => (
                    <Badge
                      key={`${addon?._id || "addon"}-tag-${idx}`}
                      className="border-amber-200/30 bg-amber-500/15 text-amber-100"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="rounded-[28px] border border-white/15 bg-white/10 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.12)] backdrop-blur-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
                Quick details
              </p>
              <div className="mt-4 space-y-3 text-sm">
                <DetailRow
                  label="Type"
                  value={addon.type === "shop" ? "Shop" : "Service"}
                />
                <DetailRow
                  label="Category"
                  value={capitalizeWords(addon.category)}
                />
                <DetailRow
                  label="Status"
                  value={addon.isActive === false ? "Inactive" : "Active"}
                />
                <DetailRow
                  label="Featured"
                  value={addon.isFeatured ? "Yes" : "No"}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 border-t border-white/10 bg-white/10 px-5 py-4 backdrop-blur-xl sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-2xl border border-slate-200/30 bg-white/90 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-white"
            >
              Close
            </button>

            <button
              type="button"
              onClick={() => onPrimaryAction?.(addon)}
              className="inline-flex items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              {primaryLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddonRail({
  title,
  subtitle,
  items,
  activeCategory,
  setActiveCategory,
  onOpenDetails,
  onPrimaryAction,
  primaryLabelForItem,
}) {
  const categories = useMemo(() => {
    const present = new Set(
      (items || [])
        .map((item) => String(item?.category || "").trim())
        .filter(Boolean),
    );

    const preferredOrder = subtitle.toLowerCase().includes("service")
      ? SERVICE_CATEGORIES
      : SHOP_CATEGORIES;

    return [
      ...preferredOrder.filter((cat) => present.has(cat)),
      ...Array.from(present).filter((cat) => !preferredOrder.includes(cat)),
    ];
  }, [items, subtitle]);

  const filtered = useMemo(() => {
    if (!activeCategory || activeCategory === "all") return items || [];
    return (items || []).filter(
      (item) => String(item?.category || "") === activeCategory,
    );
  }, [activeCategory, items]);

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-white/80 text-indigo-600 shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold tracking-tight text-slate-900">
                {title}
              </h3>
              <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
            </div>
          </div>
        </div>

        <Badge className="border-slate-200/70 bg-white/70 text-slate-700">
          {filtered.length} item{filtered.length === 1 ? "" : "s"}
        </Badge>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <GlassPill
          active={!activeCategory || activeCategory === "all"}
          onClick={() => setActiveCategory("all")}
        >
          All
        </GlassPill>

        {categories.map((cat) => (
          <GlassPill
            key={cat}
            active={activeCategory === cat}
            onClick={() => setActiveCategory(cat)}
          >
            {capitalizeWords(cat)}
          </GlassPill>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No items in this category"
          description="Try another category tab to see available addons."
        />
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((addon, index) => {
                const imageUrl = getAddonImage(addon);
                const currency = addon.currency || "INR";
                const priceText = formatPrice(addon.price, currency);
                const shortDescription = addon.description || "";
                const isShop = addon.type === "shop";

                return (
                  <motion.article
                    key={addon._id || addon.id || addon.title || index}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.32, delay: index * 0.03 }}
                    className="group w-[290px] shrink-0 snap-start overflow-hidden rounded-[30px] border border-white/20 bg-white/65 shadow-[0_12px_40px_rgba(15,23,42,0.08)] backdrop-blur-2xl transition hover:-translate-y-1 hover:shadow-[0_20px_60px_rgba(15,23,42,0.12)]"
                  >
                    <div className="p-3">
                      <div className="overflow-hidden rounded-[24px] bg-slate-100">
                        <div className="relative aspect-[4/3]">
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt={addon.title || "Addon"}
                              fill
                              sizes="(max-width: 768px) 80vw, 290px"
                              className="object-cover transition duration-500 group-hover:scale-[1.04]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
                              <ShoppingBag className="h-8 w-8" />
                            </div>
                          )}

                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />

                          <div className="absolute left-3 top-3 flex gap-2">
                            <Badge className="border-white/15 bg-white/15 text-white">
                              {isShop ? "Shop" : "Service"}
                            </Badge>
                            {addon.isFeatured ? (
                              <Badge className="border-amber-200/30 bg-amber-500/15 text-amber-100">
                                Featured
                              </Badge>
                            ) : null}
                          </div>

                          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/55 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
                            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                            {capitalizeWords(addon.category)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 px-4 pb-4">
                      <div>
                        <h4 className="line-clamp-1 text-base font-bold tracking-tight text-slate-900">
                          {addon.title || "Untitled addon"}
                        </h4>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="text-lg font-black tracking-tight text-slate-900">
                            {priceText || "—"}
                          </span>
                        </div>
                      </div>

                      <p
                        className="text-sm leading-6 text-slate-600"
                        style={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {shortDescription || "No description added yet."}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {addon?.gstPercentage !== null &&
                        addon?.gstPercentage !== undefined &&
                        addon?.gstPercentage !== "" ? (
                          <Badge className="border-sky-200/30 bg-sky-500/10 text-sky-700">
                            GST {addon.gstPercentage}%
                          </Badge>
                        ) : null}

                        {isShop &&
                        addon?.stock !== null &&
                        addon?.stock !== undefined ? (
                          <Badge className="border-violet-200/30 bg-violet-500/10 text-violet-700">
                            Stock {addon.stock}
                          </Badge>
                        ) : null}
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onOpenDetails(addon)}
                          className="inline-flex flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 px-3 py-3 text-xs font-semibold text-slate-700 transition hover:bg-white"
                        >
                          See full details
                        </button>

                        <button
                          type="button"
                          onClick={() => onPrimaryAction?.(addon)}
                          className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-3 py-3 text-xs font-semibold text-white transition hover:bg-black"
                        >
                          {primaryLabelForItem(addon)}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}
    </section>
  );
}

export default function AddonsSection({
  space,
  spaceType,
  role,
  variant,
  onEnquire,
}) {
  const addToCart = useSpaceStore((s) => s.addToCart);

  const [mode, setMode] = useState("all");
  const [serviceCategory, setServiceCategory] = useState("all");
  const [shopCategory, setShopCategory] = useState("all");
  const [selectedAddon, setSelectedAddon] = useState(null);

  const addons = useMemo(() => {
    const list = Array.isArray(space?.addons) ? space.addons : [];
    return list.filter((addon) => addon?.isActive !== false);
  }, [space?.addons]);

  const serviceItems = useMemo(
    () => addons.filter((addon) => addon?.type === "service"),
    [addons],
  );

  const shopItems = useMemo(
    () => addons.filter((addon) => addon?.type === "shop"),
    [addons],
  );

  const serviceCount = serviceItems.length;
  const shopCount = shopItems.length;

  useEffect(() => {
    setServiceCategory("all");
    setShopCategory("all");
    setSelectedAddon(null);
  }, [space?._id]);

  const openDetails = (addon) => setSelectedAddon(addon);
  const closeDetails = () => setSelectedAddon(null);

  const primaryActionForAddon = (addon) => {
    if (!addon) return;

    if (addon.type === "shop") {
      if (typeof addToCart === "function") {
        addToCart({
          id: addon._id || addon.id || addon.title,
          source: "addon",
          name: addon.title,
          type: "shop",
          unitPrice: Number(addon.price || 0),
          qty: 1,
          meta: addon,
        });
      }
      return;
    }

    onEnquire?.(addon);
  };

  const primaryLabelForItem = (addon) => {
    if (addon?.type === "shop") return "Add to cart";
    return "Enquire";
  };

  const modeContent = useMemo(() => {
    if (mode === "service") {
      return {
        title: "Service addons",
        subtitle: "Professional services for legal, compliance, finance and marketing.",
        items: serviceItems,
        activeCategory: serviceCategory,
        setActiveCategory: setServiceCategory,
      };
    }

    if (mode === "shop") {
      return {
        title: "Shop items",
        subtitle: "Food, beverages and desk-friendly essentials.",
        items: shopItems,
        activeCategory: shopCategory,
        setActiveCategory: setShopCategory,
      };
    }

    return null;
  }, [mode, serviceCategory, serviceItems, shopCategory, shopItems]);

  const hasAnyAddons = addons.length > 0;

  if (!hasAnyAddons) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-2xl bg-white/80 text-indigo-600 shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              Addons
            </h3>
            <p className="text-sm text-slate-500">
              Optional services and shop items will appear here.
            </p>
          </div>
        </div>

        <EmptyState
          title="No addons available"
          description="This space does not have any active addons yet."
        />
      </div>
    );
  }

  return (
    <>
      <section className="space-y-6">
        <div className="rounded-[32px] border border-white/50 bg-white/70 p-5 shadow-[0_16px_60px_rgba(15,23,42,0.08)] backdrop-blur-2xl">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-md">
                  <Sparkles className="h-4 w-4" />
                </div>
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">
                  Addons
                </span>
              </div>

              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
                Extra services & essentials
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                Browse service addons and shop items with category filters.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {MODE_TABS.map((tab) => (
                <GlassPill
                  key={tab.value}
                  active={mode === tab.value}
                  onClick={() => setMode(tab.value)}
                >
                  {tab.label}
                  {tab.value === "service" ? ` (${serviceCount})` : null}
                  {tab.value === "shop" ? ` (${shopCount})` : null}
                  {tab.value === "all" ? ` (${addons.length})` : null}
                </GlassPill>
              ))}
            </div>
          </div>
        </div>

        {mode === "all" ? (
          <div className="space-y-10">
            {serviceItems.length > 0 ? (
              <AddonRail
                title="Services"
                subtitle="Legal, compliance, finance and marketing addons"
                items={serviceItems}
                activeCategory={serviceCategory}
                setActiveCategory={setServiceCategory}
                onOpenDetails={openDetails}
                onPrimaryAction={primaryActionForAddon}
                primaryLabelForItem={primaryLabelForItem}
              />
            ) : null}

            {shopItems.length > 0 ? (
              <AddonRail
                title="Shop"
                subtitle="Food, beverages and workspace essentials"
                items={shopItems}
                activeCategory={shopCategory}
                setActiveCategory={setShopCategory}
                onOpenDetails={openDetails}
                onPrimaryAction={primaryActionForAddon}
                primaryLabelForItem={primaryLabelForItem}
              />
            ) : null}
          </div>
        ) : (
          <AddonRail
            title={modeContent.title}
            subtitle={modeContent.subtitle}
            items={modeContent.items}
            activeCategory={modeContent.activeCategory}
            setActiveCategory={modeContent.setActiveCategory}
            onOpenDetails={openDetails}
            onPrimaryAction={primaryActionForAddon}
            primaryLabelForItem={primaryLabelForItem}
          />
        )}
      </section>

      <AddonModal
        open={Boolean(selectedAddon)}
        addon={selectedAddon}
        onClose={closeDetails}
        onPrimaryAction={(addon) => {
          primaryActionForAddon(addon);
          closeDetails();
        }}
        primaryLabel={
          selectedAddon?.type === "shop" ? "Add to cart" : "Enquire"
        }
      />
    </>
  );
}