"use client";

import React, { useCallback, useMemo } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { useSpaceStore } from "../../../store/useSpaceStore";
import { normalizePlan } from "../../../utils/booking";

const PLAN_LABELS = {
  daily: "Daily Plan",
  weekly: "Weekly Plan",
  monthly: "Monthly Plan",
};

function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatResourceType(value) {
  return String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function normalizeAssignedResources(plan) {
  return (plan?.assignedResources || []).map((item) => ({
    id: item.resource?._id || item.resource || item.resourceId || item._id || item.id,
    name: item.resource?.name || item.labelSnapshot || "Resource",
    type: item.resource?.type || item.typeSnapshot || "",
    credits: Number(item.credits || 1),
  }));
}

function buildPlanPricing(plan) {
  return {
    hourly: 0,
    daily: plan.type === "daily" ? plan.price : 0,
    weekly: plan.type === "weekly" ? plan.price : 0,
    monthly: plan.type === "monthly" ? plan.price : 0,
    currency: plan.raw?.currency || "INR",
    show: {
      hourly: false,
      daily: plan.type === "daily",
      weekly: plan.type === "weekly",
      monthly: plan.type === "monthly",
    },
  };
}

export default function PricingTable(props) {
  const { onSelectPlan } = props || {};
  const selectedSpace = useSpaceStore((state) => state.selectedSpace);
  const storePlans = selectedSpace?.pricingPlans || [];
  const setBaseItem = useSpaceStore((state) => state.setBaseItem);
  const setBookingTarget = useSpaceStore((state) => state.setBookingTarget);
  const setSelectedResourceId = useSpaceStore((state) => state.setSelectedResourceId);
  const clearSelectedBooking = useSpaceStore((state) => state.clearSelectedBooking);
  const clearCart = useSpaceStore((state) => state.clearCart);
  const incomingPlans = props?.plans && Array.isArray(props.plans) ? props.plans : storePlans;

  const plans = useMemo(() => {
    return (incomingPlans || [])
      .map((rawPlan, index) => {
        const type = normalizePlan(rawPlan.type);
        if (!["daily", "weekly", "monthly"].includes(type)) return null;
        const price = Number(rawPlan.price ?? rawPlan.priceSnapshot ?? 0) || 0;
        const gstPercent = Number(rawPlan.gstPercentage ?? 18);
        const gst = Math.round((price * gstPercent) / 100);
        const resources = normalizeAssignedResources(rawPlan);
        const inclusions = Array.isArray(rawPlan.inclusions)
          ? rawPlan.inclusions.filter(Boolean)
          : [];
        return {
          id: rawPlan._id || rawPlan.id || `plan-${index}`,
          raw: rawPlan,
          type,
          label: rawPlan.title || PLAN_LABELS[type],
          price,
          gst,
          total: price + gst,
          resources,
          inclusions,
          popular: Boolean(rawPlan.popular),
        };
      })
      .filter(Boolean)
      .sort((a, b) => Number(a.raw?.order || 0) - Number(b.raw?.order || 0));
  }, [incomingPlans]);

  const handleSelectPlan = useCallback((plan) => {
    if (!plan?.id) return;

    const pricing = buildPlanPricing(plan);
    const planItem = {
      id: plan.id,
      source: "plan",
      name: plan.label,
      type: plan.type,
      unitPrice: plan.price,
      qty: 1,
      pricing,
      meta: {
        ...(plan.raw || {}),
        planId: plan.id,
        planName: plan.label,
        selectedPlan: plan.type,
        bookingType: plan.type,
        type: plan.type,
        price: plan.price,
        gstPercentage: Number(plan.raw?.gstPercentage ?? 18),
        assignedResources: plan.raw?.assignedResources || [],
        resources: plan.resources,
        purchaseIntent: "PLAN_MEMBERSHIP",
        membershipPlan: true,
        spaceId: selectedSpace?._id || plan.raw?.space || null,
        space: selectedSpace?._id || plan.raw?.space || null,
        spaceType: selectedSpace?.spaceType || null,
      },
    };

    clearCart?.();
    clearSelectedBooking?.();
    setSelectedResourceId?.(null);
    setBaseItem(planItem);
    setBookingTarget?.({
      id: selectedSpace?._id || null,
      resourceId: null,
      mode: "plan",
      planId: plan.id,
      planType: plan.type,
      spaceType: selectedSpace?.spaceType || null,
    });

    onSelectPlan?.(plan, planItem);
  }, [
    clearCart,
    clearSelectedBooking,
    onSelectPlan,
    selectedSpace,
    setBaseItem,
    setBookingTarget,
    setSelectedResourceId,
  ]);

  if (!plans.length) return null;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-heading text-xl font-semibold text-foreground">Membership Plans</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Buy reservation rights for included resources. Reservations remain subject to live availability.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {plans.map((plan) => (
          <div key={plan.id} className={`relative rounded-xl border bg-card p-4 shadow-sm ${plan.popular ? "border-primary ring-1 ring-primary/20" : "border-border"}`}>
            {plan.popular ? (
              <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold text-primary-foreground">
                <Star className="h-3 w-3" />
                Popular
              </div>
            ) : null}

            <div className="pr-16">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-primary">
                {PLAN_LABELS[plan.type]}
              </p>
              <h3 className="mt-1 font-heading text-base font-semibold text-foreground">{plan.label}</h3>
            </div>

            <div className="mt-3">
              <span className="font-heading text-2xl font-bold text-primary">
                Rs. {formatMoney(plan.price)}
              </span>
              <span className="ml-1 text-xs text-muted-foreground">+ GST</span>
              <p className="mt-0.5 text-xs font-semibold text-slate-600">Total Rs. {formatMoney(plan.total)}</p>
            </div>

            {plan.inclusions.length ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {plan.inclusions.slice(0, 5).map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200"
                  >
                    {item}
                  </span>
                ))}
                {plan.inclusions.length > 5 ? (
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                    +{plan.inclusions.length - 5}
                  </span>
                ) : null}
              </div>
            ) : null}

            <div className="mt-3 max-h-36 space-y-1.5 overflow-y-auto pr-1">
              {plan.resources.length ? plan.resources.map((resource) => (
                <div key={resource.id} className="flex items-start gap-2 rounded-lg bg-slate-50 p-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">{resource.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {resource.credits} credit(s) - {formatResourceType(resource.type)}
                    </p>
                  </div>
                </div>
              )) : (
                <div className="rounded-lg bg-slate-50 p-2 text-xs text-slate-500">
                  No resources assigned to this plan.
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!plan.resources.length}
              onClick={() => handleSelectPlan(plan)}
              className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition hover:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              Purchase Plan
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
