"use client";
import { useState } from "react";
import { postBookingFeedback } from "@/lib/api/feedback";

export default function BookingFeedbackModal({ bookingId, userId }) {
  const [open, setOpen] = useState(true);
  const [rating, setRating] = useState("very_easy");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);

  if (!open) return null;

  const submit = async () => {
    try {
      await postBookingFeedback({ userId, bookingId, easeRating: rating, feedbackText: text });
      setSent(true);
      setTimeout(() => setOpen(false), 900);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg w-11/12 md:w-1/3 p-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium">How was your booking experience?</h3>
          <button onClick={() => setOpen(false)} className="text-gray-500">✕</button>
        </div>

        {sent ? (
          <div className="py-6 text-green-600">Thanks — feedback received.</div>
        ) : (
          <div className="py-4">
            <div className="flex gap-2 mb-3">
              <button className={`px-3 py-2 rounded ${rating=== 'very_easy' ? 'bg-blue-600 text-white' : 'border'}`} onClick={() => setRating('very_easy')}>Very Easy</button>
              <button className={`px-3 py-2 rounded ${rating=== 'good' ? 'bg-blue-600 text-white' : 'border'}`} onClick={() => setRating('good')}>Good</button>
              <button className={`px-3 py-2 rounded ${rating=== 'confusing' ? 'bg-blue-600 text-white' : 'border'}`} onClick={() => setRating('confusing')}>Confusing</button>
              <button className={`px-3 py-2 rounded ${rating=== 'had_issues' ? 'bg-blue-600 text-white' : 'border'}`} onClick={() => setRating('had_issues')}>Had Issues</button>
            </div>

            <textarea className="w-full p-2 border rounded mb-3" rows={3} placeholder="What can we improve? (optional)" value={text} onChange={(e)=>setText(e.target.value)} />

            <div className="flex gap-2">
              <button onClick={submit} className="flex-1 bg-blue-600 text-white py-2 rounded">Send</button>
              <button onClick={()=>setOpen(false)} className="flex-1 border py-2 rounded">Skip</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
