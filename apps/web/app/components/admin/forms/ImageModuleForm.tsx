"use client";

import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MediaPicker } from "../MediaPicker";
import { fetchMediaFiles } from "@/app/actions/mediaActions";

interface MediaFile {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
  user: { name: string; email: string };
}

interface ImageModuleFormProps {
  defaultValues?: {
    mediaUrl?: string;
    altText?: string;
    caption?: string;
    width?: "full" | "large" | "medium" | "small";
    alignment?: "left" | "center" | "right";
  };
  onSubmit: (config: any) => void;
  isLoading?: boolean;
}

export function ImageModuleForm({
  defaultValues,
  onSubmit,
  isLoading,
}: ImageModuleFormProps) {
  const [mediaUrl, setMediaUrl] = useState(defaultValues?.mediaUrl || "");
  const [altText, setAltText] = useState(defaultValues?.altText || "");
  const [caption, setCaption] = useState(defaultValues?.caption || "");
  const [width, setWidth] = useState(defaultValues?.width || "full");
  const [alignment, setAlignment] = useState(
    defaultValues?.alignment || "center",
  );
  const [showPicker, setShowPicker] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);

  // Pre-fetch media files when form mounts so picker opens instantly
  useEffect(() => {
    setLoadingFiles(true);
    fetchMediaFiles()
      .then(setMediaFiles)
      .finally(() => setLoadingFiles(false));
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ mediaUrl, altText, caption, width, alignment });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Image picker */}
      <div className="space-y-2">
        <Label>Image</Label>

        {/* Priority 1: If we have a URL, show the image preview */}
        {mediaUrl ? (
          <div className="relative group rounded-lg overflow-hidden border border-gray-200 bg-transparent">
            <img
              src={
                mediaUrl.startsWith("http")
                  ? mediaUrl
                  : `http://localhost:3001${mediaUrl}`
              }
              alt="Selected"
              className="relative z-0 w-full h-40 object-cover"
            />
            <button
            type="button"
            onClick={() => setShowPicker(true)}
            // Change bg-black to bg-black/0 so it starts fully transparent
            className="absolute inset-0 z-10 bg-black/0 hover:bg-black/40 transition-all flex items-center justify-center group"
            >
            <span className="text-white text-sm font-medium opacity-0 group-hover:opacity-100">
                Change Image
            </span>
            </button>
          </div>
        ) : (
          /* Priority 2: If no URL, show the upload placeholder */
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            disabled={loadingFiles} // Keep this! It prevents clicking while loading.
            className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-blue-400 hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-2xl text-gray-300">
              {loadingFiles ? "⏳" : "🖼"}
            </span>
            <span className="text-sm text-gray-500">
              {loadingFiles
                ? "Loading library..."
                : "Select from Media Library"}
            </span>
          </button>
        )}
      </div>

      {/* Media picker modal */}
      {showPicker && (
        <MediaPicker
          files={mediaFiles}
          onSelect={(file) => {
            setMediaUrl(file.url);
            setShowPicker(false);
          }}
          onClose={() => setShowPicker(false)}
        />
      )}

      {/* Alt text */}
      <div className="space-y-2">
        <Label htmlFor="altText">Alt Text</Label>
        <Input
          id="altText"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          placeholder="Describe the image for accessibility"
        />
      </div>

      {/* Caption */}
      <div className="space-y-2">
        <Label htmlFor="caption">Caption (optional)</Label>
        <Input
          id="caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Image caption shown below"
        />
      </div>

      {/* Width */}
      <div className="space-y-2">
        <Label>Width</Label>
        <div className="grid grid-cols-4 gap-2">
          {(["full", "large", "medium", "small"] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWidth(w)}
              className={`py-1.5 text-xs rounded border-2 capitalize transition-colors ${
                width === w
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      {/* Alignment */}
      <div className="space-y-2">
        <Label>Alignment</Label>
        <div className="grid grid-cols-3 gap-2">
          {(["left", "center", "right"] as const).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlignment(a)}
              className={`py-1.5 text-xs rounded border-2 capitalize transition-colors ${
                alignment === a
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <Button
        type="submit"
        disabled={isLoading || !mediaUrl}
        className="w-full"
      >
        {isLoading ? "Saving..." : "Save Module"}
      </Button>
    </form>
  );
}
