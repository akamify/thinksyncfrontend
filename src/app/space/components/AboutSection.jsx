"use client";

import React, { useMemo, useState } from "react";
import { Sparkles, ChevronDown, ChevronUp } from "lucide-react";

function splitParagraphs(text) {
  if (!text) return [];
  return String(text)
    .split(/\n\s*\n/g)
    .map((part) => part.trim())
    .filter(Boolean);
}

export default function AboutSection({ space }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const paragraphs = useMemo(
    () => splitParagraphs(space?.longDescription),
    [space?.longDescription]
  );

  if (!space) return null;

  const summaryText =
    paragraphs[0] ||
    `Explore ${space?.name || "this space"} with flexible workspace options, modern amenities, and convenient access to nearby business hubs.`;

  const hasMoreContent = paragraphs.length > 2;

  return (
    <section
      id="about"
      className="scroll-mt-24 rounded-[5px] border border-slate-200/70 bg-white p-2 ring-1 ring-black/5 sm:p-7"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
            About
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            About {space?.name || "this space"}
          </h2>
        </div>

        <div className="hidden items-center gap-2 rounded-full bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-2 text-xs font-semibold text-indigo-700 shadow-sm sm:inline-flex">
          <Sparkles className="h-3.5 w-3.5" />
          Workspace overview
        </div>
      </div>

      <div className="rounded-2xl bg-slate-50/80 p-4 sm:p-5">
        <div
          className="space-y-4 text-sm leading-7 text-slate-700 sm:text-[15px]"
          style={
            !isExpanded
              ? {
                  display: "-webkit-box",
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: 5,
                  overflow: "hidden",
                }
              : undefined
          }
        >
          <p>{summaryText}</p>

          {paragraphs.length > 1 &&
            paragraphs.slice(1).map((paragraph, index) => (
              <p key={`about-paragraph-${index}`}>{paragraph}</p>
            ))}
        </div>

        {hasMoreContent && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
          >
            {isExpanded ? (
              <>
                See less <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                See more <ChevronDown className="h-4 w-4" />
              </>
            )}
          </button>
        )}
      </div>
    </section>
  );
}