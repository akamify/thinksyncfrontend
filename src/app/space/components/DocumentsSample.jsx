"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  FileText,
} from "lucide-react";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

function normalizeKey(value = "") {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

function prettifyLabel(value = "") {
  return String(value || "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

const TAB_ORDER = [
  { key: "company_registration", label: "Company Registration" },
  { key: "gst_registration", label: "GST Registration" },
  { key: "business_address", label: "Business Address" },
];

function getSolutionTypes(doc) {
  const raw = Array.isArray(doc?.solutionTypes) ? doc.solutionTypes : [];
  return [...new Set(raw.map(normalizeKey).filter(Boolean))];
}

function getDocumentTitle(doc) {
  return (
    doc?.label ||
    prettifyLabel(doc?.documentType || doc?.documentKey || doc?.customType || "Document")
  );
}

function getDocumentSubTitle(doc) {
  return doc?.note?.trim() || "";
}

function sortDocs(docs = []) {
  const rank = {
    AVAILABLE: 0,
    NOT_AVAILABLE: 1,
  };

  return [...docs].sort((a, b) => {
    const ra = rank[a?.status] ?? 9;
    const rb = rank[b?.status] ?? 9;
    if (ra !== rb) return ra - rb;

    return (
      new Date(b?.updatedAt || b?.createdAt || 0) -
      new Date(a?.updatedAt || a?.createdAt || 0)
    );
  });
}

function buildTabsFromDocuments(documents = []) {
  return TAB_ORDER.map((tab) => {
    const docs = (documents || []).filter((doc) => {
      const solutionTypes = getSolutionTypes(doc);
      return solutionTypes.includes(tab.key);
    });

    return {
      ...tab,
      docs: sortDocs(docs),
    };
  });
}

function DocRow({ doc, onOpenSample }) {
  const title = getDocumentTitle(doc);
  const subTitle = getDocumentSubTitle(doc);
  const hasSample = Boolean(doc?.file?.url);
  const isAvailable = doc?.status === "AVAILABLE" && hasSample;

  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-900">{title}</p>
        {subTitle ? (
          <p className="mt-1 text-sm leading-6 text-slate-500">{subTitle}</p>
        ) : null}
      </div>

      {isAvailable ? (
        <button
          type="button"
          onClick={() => onOpenSample?.(doc)}
          className="shrink-0 text-sm font-medium text-indigo-700 transition hover:text-indigo-800"
        >
          View Sample
        </button>
      ) : (
        <span className="shrink-0 text-sm text-slate-400">Sample not provided</span>
      )}
    </div>
  );
}

function TabButton({ tab, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex min-w-[190px] items-center gap-2.5 rounded-t-xl border px-4 py-3 text-left text-sm font-medium transition",
        isActive
          ? "border-slate-200 bg-white text-slate-900 shadow-sm"
          : "border-slate-200/60 bg-white/70 text-slate-600 hover:bg-white"
      )}
    >
      <BadgeCheck className={cn("h-4 w-4", isActive ? "text-indigo-600" : "text-slate-400")} />
      <span className="truncate">{tab.label}</span>
    </button>
  );
}

function SectionPanel({ title, subtitle, open, onToggle, children }) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left"
      >
        <div>
          <p className="text-sm font-medium text-slate-900">{title}</p>
          {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
        </div>

        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-slate-200 px-4 pb-2">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="flex items-start gap-3 py-4 text-sm text-slate-500">
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
      <div>
        <p className="font-medium text-slate-700">{title}</p>
        <p className="mt-1 leading-6 text-slate-500">{description}</p>
      </div>
    </div>
  );
}

export default function DocumentsSample({
  spaceName = "this workspace",
  documents = [],
  className = "",
  onOpenSample,
}) {
  const tabs = useMemo(() => buildTabsFromDocuments(documents), [documents]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(TAB_ORDER[0].key);
  const [sharedOpen, setSharedOpen] = useState(true);
  const [unavailableOpen, setUnavailableOpen] = useState(false);

  useEffect(() => {
    const exists = tabs.some((tab) => tab.key === activeTab);
    if (!exists) setActiveTab(TAB_ORDER[0].key);
  }, [tabs, activeTab]);

  const active =
    tabs.find((tab) => tab.key === activeTab) ||
    tabs[0] ||
    { key: activeTab, label: prettifyLabel(activeTab), docs: [] };

  const activeDocs = active?.docs || [];
  const sharedDocs = activeDocs.filter((doc) => doc?.status === "AVAILABLE" && doc?.file?.url);
  const unavailableDocs = activeDocs.filter((doc) => doc?.status !== "AVAILABLE" || !doc?.file?.url);

  const openSample = (doc) => {
    if (onOpenSample) {
      onOpenSample(doc);
      return;
    }

    if (doc?.file?.url) {
      window.open(doc.file.url, "_blank", "noopener,noreferrer");
    }
  };

  const hasAnyDocs = tabs.some((tab) => tab.docs.length > 0);

  return (
    <section
      className={cn(
        "overflow-hidden rounded-[10px] border border-gray-300 bg-white backdrop-blur-2xl",
        className
      )}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 border-b border-white/40 px-4 py-4 text-left sm:px-5 sm:py-5"
      >
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/60 bg-white/70 text-indigo-600 shadow-sm">
            <FileText className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-indigo-600">
              Documents
            </p>
            <h3 className="mt-1 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
              Documents provided by {spaceName}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              View documents grouped by solution type
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-sm font-medium text-indigo-700">
          <span className="hidden sm:inline">{isOpen ? "Hide documents" : "View documents"}</span>
          <span className="sm:hidden">{isOpen ? "Hide" : "View"}</span>
          <ChevronDown
            className={cn("h-4 w-4 transition-transform duration-200", isOpen && "rotate-180")}
          />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="p-4 sm:p-5">
              <div className="mb-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {tabs.map((tab) => (
                  <TabButton
                    key={tab.key}
                    tab={tab}
                    isActive={activeTab === tab.key}
                    onClick={() => setActiveTab(tab.key)}
                  />
                ))}
              </div>

              {hasAnyDocs ? (
                <>
                  <SectionPanel
                    title="Documents shared within 1 day of purchase"
                    subtitle={active?.label || "Selected category"}
                    open={sharedOpen}
                    onToggle={() => setSharedOpen((prev) => !prev)}
                  >
                    {sharedDocs.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {sharedDocs.map((doc) => (
                          <DocRow key={doc._id} doc={doc} onOpenSample={openSample} />
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        title={`No documents available for ${active?.label || "this category"}`}
                        description="There are no available documents in this solution tab yet."
                      />
                    )}
                  </SectionPanel>

                  <div className="mt-3">
                    <SectionPanel
                      title="Documents unavailable"
                      subtitle={active?.label || "Selected category"}
                      open={unavailableOpen}
                      onToggle={() => setUnavailableOpen((prev) => !prev)}
                    >
                      {unavailableDocs.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                          {unavailableDocs.map((doc) => (
                            <DocRow key={doc._id} doc={doc} onOpenSample={openSample} />
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-start gap-3 py-4 text-sm text-slate-500">
                          <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          All documents are available for this category.
                        </div>
                      )}
                    </SectionPanel>
                  </div>
                </>
              ) : (
                <div className="rounded-[28px] border border-white/60 bg-white/55 p-8 text-center shadow-[0_12px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl">
                  <CircleAlert className="mx-auto h-10 w-10 text-slate-400" />
                  <h4 className="mt-3 text-base font-semibold text-slate-900">
                    No documents found
                  </h4>
                  <p className="mt-2 text-sm text-slate-500">
                    Add documents from the admin panel and they will appear here automatically.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}