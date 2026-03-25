// src/lib/checkoutUtils.js
export function loadCashfreeSdk() {
  const SRC = "https://sdk.cashfree.com/js/v3/cashfree.js";
  return new Promise((resolve, reject) => {
    if (typeof window !== "undefined" && (window.Cashfree || window.cashfree)) {
      return resolve(window.Cashfree || window.cashfree);
    }
    const existing = document.querySelector(`script[src="${SRC}"]`);
    if (existing) {
      const check = () => {
        if (window.Cashfree || window.cashfree) return resolve(window.Cashfree || window.cashfree);
        setTimeout(check, 50);
      };
      return check();
    }
    const script = document.createElement("script");
    script.src = SRC;
    script.async = true;
    script.onload = () => {
      if (window.Cashfree || window.cashfree) return resolve(window.Cashfree || window.cashfree);
      setTimeout(() => {
        if (window.Cashfree || window.cashfree) resolve(window.Cashfree || window.cashfree);
        else reject(new Error("Cashfree SDK loaded but global not found"));
      }, 50);
    };
    script.onerror = (e) => reject(new Error("Failed to load Cashfree SDK: " + String(e)));
    document.head.appendChild(script);
  });
}

export const findPlanIdFromSpace = (spaceObj, wantedType) => {
  try {
    if (!spaceObj || !Array.isArray(spaceObj.pricingPlans)) return null;
    const want = (wantedType || "").toString().toLowerCase();

    let f = spaceObj.pricingPlans.find((p) =>
      ((p.type || p.priceType || p.key || p.title || p.label || "") + "")
        .toString()
        .toLowerCase() === want
    );
    if (f) return f._id ?? null;

    f = spaceObj.pricingPlans.find((p) => {
      const t = ((p.type || p.priceType || p.key || p.title || p.label || "") + "")
        .toString()
        .toLowerCase();
      return t.includes(want) || want.includes(t);
    });
    if (f) return f._id ?? null;

    if (spaceObj.pricingPlans.length === 1) return spaceObj.pricingPlans[0]._id ?? null;

    f = spaceObj.pricingPlans.find((p) => p.isActive !== false);
    return f?._id ?? null;
  } catch (err) {
    console.warn("findPlanIdFromSpace error:", err);
    return null;
  }
};

export const formatINR = (n) =>
  typeof n === "number"
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n)
    : "₹0";