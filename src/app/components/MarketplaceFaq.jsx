const FAQ_SETS = {
  coworking: {
    label: "Coworking",
    items: [
      {
        question: "What is a coworking space?",
        answer:
          "A coworking space is a professionally managed shared workplace with desks, private cabins, meeting rooms, internet, and common amenities.",
      },
      {
        question: "How much does a coworking desk cost?",
        answer:
          "Pricing varies by city, location, workspace brand, seat type, and lease duration. Listings show the available starting or quoted price where provided.",
      },
      {
        question: "Can I book monthly seating?",
        answer:
          "Yes. Dedicated desks, open desks, and private cabins can be offered on monthly terms when that seating option is available at the workspace.",
      },
      {
        question: "Are meeting rooms included?",
        answer:
          "Meeting-room access depends on the selected workspace and plan. Some plans include credits, while others price meeting rooms separately.",
      },
    ],
  },
  private_office: {
    label: "Private Office",
    items: [
      {
        question: "What is a private office?",
        answer:
          "A private office is a dedicated, access-controlled workspace for one company, with shared or exclusive amenities depending on the property.",
      },
      {
        question: "How many seats can a private office accommodate?",
        answer:
          "Capacity depends on the floor area and layout. Each listing may include the floor size, configuration, and available seating details.",
      },
      {
        question: "What facilities are included?",
        answer:
          "Facilities can include internet, power backup, reception, meeting rooms, security, parking, housekeeping, and pantry access.",
      },
      {
        question: "Can the office size be upgraded later?",
        answer:
          "Expansion depends on availability in the same center or building. A workspace consultant can help review upgrade options before finalizing terms.",
      },
    ],
  },
  long_term: {
    label: "Long-Term Leasing",
    items: [
      {
        question: "What is commercial office leasing?",
        answer:
          "Commercial office leasing gives a business dedicated workspace for an agreed lease period, rent, deposit, lock-in, and operating terms.",
      },
      {
        question: "What lease durations are available?",
        answer:
          "Lease duration varies by property. The final term can depend on workspace type, fit-out requirements, team size, and owner approval.",
      },
      {
        question: "What fit-out options are supported?",
        answer:
          "Properties may be furnished, warm shell, or customizable. Layout and fit-out support is confirmed during consultation and site evaluation.",
      },
      {
        question: "Are maintenance charges included?",
        answer:
          "Maintenance may be included in an all-inclusive quote or charged separately. Review the listing price breakup and confirm commercial terms before signing.",
      },
    ],
  },
  virtual_office: {
    label: "Virtual Office",
    items: [
      {
        question: "What is a virtual office?",
        answer:
          "A virtual office provides a professional business address and selected documentation services without requiring a permanent physical desk.",
      },
      {
        question: "Can I use the address for GST registration?",
        answer:
          "GST support depends on the plan and property documentation. Choose a plan that explicitly includes GST registration assistance.",
      },
      {
        question: "Are mail-handling services included?",
        answer:
          "Mail handling and forwarding vary by plan. The listing will show inclusions or the consultant can confirm the available service.",
      },
      {
        question: "How quickly can the documents be issued?",
        answer:
          "Timelines depend on verification and plan requirements. Complete KYC and business documentation helps avoid processing delays.",
      },
    ],
  },
  event_space: {
    label: "Event Space",
    items: [
      {
        question: "What types of events can I host?",
        answer:
          "Supported events can include workshops, meetings, launches, training sessions, networking events, and private business gatherings.",
      },
      {
        question: "Can I book an event space by the hour?",
        answer:
          "Hourly, half-day, and full-day pricing depends on the venue. Available booking units are shown with each event-space listing.",
      },
      {
        question: "Is equipment included?",
        answer:
          "Equipment such as displays, projectors, microphones, and seating setups varies by venue and may be included or offered as an add-on.",
      },
      {
        question: "Can catering be arranged?",
        answer:
          "Food and beverage rules differ by venue. Some spaces offer in-house catering, while others allow approved external vendors.",
      },
    ],
  },
};

function getFaqSet(spaceType, listingMode) {
  const normalizedType = String(spaceType || "").toLowerCase();

  if (normalizedType.includes("private")) return FAQ_SETS.private_office;
  if (normalizedType.includes("virtual")) return FAQ_SETS.virtual_office;
  if (normalizedType.includes("event")) return FAQ_SETS.event_space;
  if (normalizedType.includes("managed")) return FAQ_SETS.long_term;
  if (normalizedType.includes("cowork")) return FAQ_SETS.coworking;
  if (listingMode === "long-term") return FAQ_SETS.long_term;

  return FAQ_SETS.coworking;
}

export default function MarketplaceFaq({
  cityLabel = "",
  spaceType = "",
  listingMode = "",
}) {
  const faqSet = getFaqSet(spaceType, listingMode);
  const title = `${faqSet.label} FAQs${cityLabel ? ` in ${cityLabel}` : ""}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqSet.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section className="w-full bg-white px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
          Helpful answers
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          {title}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base">
          Compare options, understand common commercial terms, and plan the next step
          before requesting a quote or workspace tour.
        </p>

        <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 shadow-sm">
          {faqSet.items.map((item, index) => (
            <details key={item.question} className="group py-5" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold text-slate-900">
                {item.question}
                <span className="text-xl font-light text-slate-400 transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
