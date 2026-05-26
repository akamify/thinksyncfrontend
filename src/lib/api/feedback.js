const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function postVisitorFeedback(payload) {
  const res = await fetch(`${API_BASE}/feedback/visitor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function postBookingFeedback(payload) {
  const res = await fetch(`${API_BASE}/feedback/booking`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function triggerReminders() {
  const res = await fetch(`${API_BASE}/feedback/reminders/trigger`, { method: "POST" });
  return res.json();
}
