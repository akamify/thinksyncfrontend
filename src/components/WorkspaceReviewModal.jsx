"use client";
import { useState } from "react";

export default function WorkspaceReviewModal({ workspaceId, bookingId, userId, onSubmit }) {
  const [open, setOpen] = useState(true);
  const [overall, setOverall] = useState(5);
  const [internet, setInternet] = useState(5);
  const [cleanliness, setCleanliness] = useState(5);
  const [staff, setStaff] = useState(5);
  const [noise, setNoise] = useState(5);
  const [comfort, setComfort] = useState(5);
  const [value, setValue] = useState(5);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async () => {
    const payload = {
      workspaceId,
      bookingId,
      userId,
      overallRating: overall,
      internetRating: internet,
      cleanlinessRating: cleanliness,
      staffRating: staff,
      noiseRating: noise,
      comfortRating: comfort,
      valueRating: value,
      reviewText: text,
    };

    if (onSubmit) await onSubmit(payload);
    setSent(true);
    setTimeout(()=>setOpen(false),800);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl p-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-medium">Share your experience</h3>
          <button onClick={()=>setOpen(false)} className="text-gray-500">✕</button>
        </div>

        {sent ? (
          <div className="py-6 text-green-600">Thanks — your review is submitted.</div>
        ) : (
          <div className="space-y-3">
            <label className="block">Overall: <input type="range" min="1" max="5" value={overall} onChange={(e)=>setOverall(Number(e.target.value))} /></label>
            <label className="block">Internet: <input type="range" min="1" max="5" value={internet} onChange={(e)=>setInternet(Number(e.target.value))} /></label>
            <label className="block">Cleanliness: <input type="range" min="1" max="5" value={cleanliness} onChange={(e)=>setCleanliness(Number(e.target.value))} /></label>
            <label className="block">Staff: <input type="range" min="1" max="5" value={staff} onChange={(e)=>setStaff(Number(e.target.value))} /></label>
            <label className="block">Noise: <input type="range" min="1" max="5" value={noise} onChange={(e)=>setNoise(Number(e.target.value))} /></label>
            <label className="block">Comfort: <input type="range" min="1" max="5" value={comfort} onChange={(e)=>setComfort(Number(e.target.value))} /></label>
            <label className="block">Value: <input type="range" min="1" max="5" value={value} onChange={(e)=>setValue(Number(e.target.value))} /></label>

            <textarea className="w-full p-2 border rounded" rows={4} placeholder="Share your experience" value={text} onChange={(e)=>setText(e.target.value)} />

            <div className="flex gap-2">
              <button onClick={submit} className="flex-1 bg-blue-600 text-white py-2 rounded">Submit Review</button>
              <button onClick={()=>setOpen(false)} className="flex-1 border py-2 rounded">Skip</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
