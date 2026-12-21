"use client";

import { useState } from "react";

export default function PhotoUploader({
  photos,
  onChange,
  max = 30,
}: {
  photos: string[];
  onChange: (photos: string[]) => void;
  max?: number;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    const remaining = max - photos.length;
    const toUpload = Array.from(files).slice(0, remaining);
    setUploading(true);
    const uploaded: string[] = [];
    for (const file of toUpload) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (res.ok && data.url) uploaded.push(data.url);
        else setError(data.error || "Some photos failed to upload");
      } catch {
        setError("Upload failed. Try again.");
      }
    }
    onChange([...photos, ...uploaded]);
    setUploading(false);
  };

  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {photos.map((url, i) => (
          <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-card-border group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(photos.filter((_, idx) => idx !== i))}
              className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              ✕
            </button>
          </div>
        ))}
        {photos.length < max && (
          <label className="aspect-square rounded-lg border-2 border-dashed border-card-border flex flex-col items-center justify-center cursor-pointer hover:border-primary/40 text-foreground/40 text-xs">
            {uploading ? (
              <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            ) : (
              <>
                <span className="text-2xl">+</span>
                <span>Add</span>
              </>
            )}
            <input type="file" accept="image/*" multiple className="hidden" disabled={uploading} onChange={(e) => handleFiles(e.target.files)} />
          </label>
        )}
      </div>
      <p className="text-xs text-foreground/40 mt-2">{photos.length}/{max} photos · JPG/PNG up to 10MB each</p>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
