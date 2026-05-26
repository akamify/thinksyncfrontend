"use client";
import { useEffect, useState } from "react";
import { postVisitorFeedback } from "@/lib/api/feedback";

export default function VisitorFeedbackWidget({ userId }) {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [issue, setIssue] = useState("cant_find");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // only once per session
    const shown = sessionStorage.getItem("visitor_feedback_shown");
    if (shown) return;

    // do not show on checkout pages
    if (window.location.pathname.includes("/checkout")) return;

    const timer = setTimeout(() => {
      setVisible(true);
      sessionStorage.setItem("visitor_feedback_shown", "1");
    }, 2 * 60 * 1000); // 2 minutes

    return () => clearTimeout(timer);
  }, []);

  const send = async () => {
    try {
      await postVisitorFeedback({
        userId: userId || null,
        sessionId: sessionStorage.getItem("sessionId") || "",
        issueType: issue,
        feedbackMessage: message,
        currentPage: window.location.pathname,
        deviceType: /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : "desktop",
      });
      setSent(true);
      setTimeout(() => setVisible(false), 1200);
    } catch (e) {
      console.error(e);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed right-4 bottom-6 z-50 w-80 md:w-96 bg-white shadow-lg rounded-lg p-4 animate-slide-up">
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-medium">Need help finding a workspace?</h4>
        <button onClick={() => setVisible(false)} className="text-gray-400">✕</button>
      </div>

      {sent ? (
        <div className="text-green-600">Thanks for your feedback — saved.</div>
      ) : (
        <>
          <select className="w-full mb-2 p-2 border rounded" value={issue} onChange={(e) => setIssue(e.target.value)}>
            <option value="cant_find">Can't find suitable space</option>
            <option value="pricing_confusion">Pricing confusion</option>
            <option value="search_filter">Search/filter issue</option>
            <option value="technical_issue">Technical issue</option>
            <option value="other">Other</option>
          </select>

          <textarea
            className="w-full p-2 border rounded mb-2"
            rows={3}
            placeholder="Tell us what problem you're facing"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <div className="flex gap-2">
            <button onClick={send} className="flex-1 bg-blue-600 text-white py-2 rounded">Send Feedback</button>
            <a href={`mailto:support@${window.location.hostname}`} className="flex-1 text-center border rounded py-2">Chat Support</a>
          </div>
        </>
      )}
    </div>
  );
}
