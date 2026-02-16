"use client";

import React, { useState, useCallback, useRef } from "react";
import {
  Upload,
  ImageIcon,
  Sparkles,
  Download,
  X,
  Camera,
  Loader2,
  AlertCircle,
  Wand2,
  Mountain,
  TreePine,
  Waves,
  Building2,
  Sun,
  CloudRain,
  Snowflake,
  Maximize,
} from "lucide-react";

// ─── Aspect Ratio Options ───
const ASPECT_RATIOS = [
  { value: "16:9", label: "Landscape 16:9", desc: "Wide cinematic" },
  { value: "4:3", label: "Landscape 4:3", desc: "Classic wide" },
  { value: "1:1", label: "Square", desc: "1:1 ratio" },
  { value: "3:4", label: "Portrait 3:4", desc: "Tall classic" },
  { value: "9:16", label: "Portrait 9:16", desc: "Phone tall" },
];

// ─── Preset Scenes ───
const PRESET_SCENES = [
  { icon: Mountain, label: "Mountain Road", prompt: "A winding mountain road at golden hour with dramatic cliffs and warm sunset light" },
  { icon: TreePine, label: "Forest Trail", prompt: "A misty forest trail covered in autumn leaves with soft morning light filtering through the trees" },
  { icon: Waves, label: "Riverside", prompt: "A peaceful riverside scene with crystal clear water reflections and lush green banks" },
  { icon: Building2, label: "City Street", prompt: "A rain-soaked Tokyo street at night with vibrant neon reflections on wet asphalt" },
  { icon: Sun, label: "Desert Highway", prompt: "An endless desert highway stretching into the horizon under a blazing orange sunset sky" },
  { icon: CloudRain, label: "Rainy Day", prompt: "A moody rainy urban street with puddle reflections and cinematic atmospheric lighting" },
  { icon: Snowflake, label: "Snowy Road", prompt: "A snow-covered mountain pass with pine trees and a dramatic winter sky" },
];

const DIECAST_PROMPT_PREFIX =
  "Macro photography of a diecast car model, high detail, tilt-shift lens effect, realistic miniature scene lighting. The car is placed in: ";

export default function Home() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [prompt, setPrompt] = useState<string>("");
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [autoEnhance, setAutoEnhance] = useState(true);
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [showBanner, setShowBanner] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be under 10 MB.");
      return;
    }
    setError(null);
    setFileName(file.name);
    const base64 = await convertToBase64(file);
    setUploadedImage(base64);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const removeImage = () => {
    setUploadedImage(null);
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleGenerate = async () => {
    if (!uploadedImage || !prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    setGeneratedImages([]);

    // Build the final prompt - add diecast prefix if auto-enhance is on
    const finalPrompt = autoEnhance
      ? `${DIECAST_PROMPT_PREFIX}"${prompt.trim()}"`
      : prompt.trim();

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: uploadedImage,
          prompt: finalPrompt,
          aspectRatio,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Generation failed");
      }

      setGeneratedImages(data.images);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (url: string, index: number) => {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    const name = `diecast-studio-${timestamp}-${index + 1}.jpg`;
    window.open(`/api/download?url=${encodeURIComponent(url)}&name=${encodeURIComponent(name)}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* ─── Header ─── */}
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
              <Camera className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)]">
              Diecast Studio
            </h1>
          </div>
          <span className="hidden text-sm text-[var(--muted)] sm:inline">
            AI-Powered Diecast Car Scene Generator
          </span>
        </div>
      </header>

      {/* ─── How It Works Banner ─── */}
      {showBanner && (
        <div className="animate-fade-in border-b border-[var(--border)] bg-[var(--card)]">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <span className="font-semibold text-[var(--accent)]">How it works:</span>
              <span className="flex items-center gap-1.5 text-[var(--foreground)]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)]/20 text-[10px] font-bold text-[var(--accent)]">1</span>
                Upload your car
              </span>
              <span className="text-[var(--muted)]">→</span>
              <span className="flex items-center gap-1.5 text-[var(--foreground)]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)]/20 text-[10px] font-bold text-[var(--accent)]">2</span>
                Pick a scene
              </span>
              <span className="text-[var(--muted)]">→</span>
              <span className="flex items-center gap-1.5 text-[var(--foreground)]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)]/20 text-[10px] font-bold text-[var(--accent)]">3</span>
                Choose size
              </span>
              <span className="text-[var(--muted)]">→</span>
              <span className="flex items-center gap-1.5 text-[var(--foreground)]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)]/20 text-[10px] font-bold text-[var(--accent)]">4</span>
                Generate!
              </span>
            </div>
            <button
              onClick={() => setShowBanner(false)}
              className="flex-shrink-0 rounded-lg p-1.5 text-[var(--muted)] transition-colors hover:bg-[var(--card-hover)] hover:text-[var(--foreground)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* ─── Left Column: Upload + Prompt ─── */}
          <div className="space-y-6">
            {/* Upload Section */}
            <section>
              <label className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Upload className="h-4 w-4" />
                Upload Your Diecast Car
              </label>

              {!uploadedImage ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                  className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 transition-all duration-300 ${isDragOver
                    ? "border-[var(--accent)] bg-[var(--accent)]/5 shadow-lg shadow-indigo-500/10"
                    : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)]/50 hover:bg-[var(--card-hover)]"
                    }`}
                >
                  <div
                    className={`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-300 ${isDragOver
                      ? "bg-[var(--accent)]/20 scale-110"
                      : "bg-[var(--card-hover)] group-hover:bg-[var(--accent)]/10"
                      }`}
                  >
                    <ImageIcon
                      className={`h-8 w-8 transition-colors duration-300 ${isDragOver
                        ? "text-[var(--accent)]"
                        : "text-[var(--muted)] group-hover:text-[var(--accent)]"
                        }`}
                    />
                  </div>
                  <p className="mb-1 text-sm font-medium text-[var(--foreground)]">
                    Drop your diecast car photo here
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    or click to browse · PNG, JPG up to 10 MB
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="animate-fade-in relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
                  <div className="relative aspect-[4/3]">
                    <img
                      src={uploadedImage}
                      alt="Uploaded diecast car"
                      className="h-full w-full object-contain p-4"
                    />
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3">
                    <span className="truncate text-sm text-[var(--muted)]">
                      {fileName}
                    </span>
                    <button
                      onClick={removeImage}
                      className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-400/10"
                    >
                      <X className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* ─── Quick Scenes (Presets) ─── */}
            <section>
              <label className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Mountain className="h-4 w-4" />
                Quick Scenes
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                {PRESET_SCENES.map((scene) => (
                  <button
                    key={scene.label}
                    onClick={() => setPrompt(scene.prompt)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all duration-200 ${prompt === scene.prompt
                      ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                      : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--accent)]/40 hover:bg-[var(--card-hover)]"
                      }`}
                  >
                    <scene.icon className="h-3.5 w-3.5 flex-shrink-0" />
                    {scene.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Prompt Section */}
            <section>
              <label
                htmlFor="scene-prompt"
                className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]"
              >
                <Sparkles className="h-4 w-4" />
                Describe Your Scene
              </label>
              <textarea
                id="scene-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A snowy mountain road at sunset with dramatic golden light..."
                rows={4}
                className="w-full resize-none rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-4 text-sm text-[var(--foreground)] placeholder-[var(--muted)]/60 outline-none transition-all duration-300 focus:border-[var(--accent)] focus:shadow-lg focus:shadow-indigo-500/5 focus:ring-1 focus:ring-[var(--accent)]/20"
              />

              {/* Auto-Enhance Toggle */}
              <div className="mt-3 flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Wand2 className={`h-4 w-4 ${autoEnhance ? "text-[var(--accent)]" : "text-[var(--muted)]"}`} />
                  <div>
                    <p className="text-xs font-medium text-[var(--foreground)]">
                      Diecast Enhancement
                    </p>
                    <p className="text-[10px] text-[var(--muted)]">
                      Auto-adds macro photography & tilt-shift styling
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setAutoEnhance(!autoEnhance)}
                  className={`relative h-6 w-11 rounded-full transition-colors duration-300 ${autoEnhance ? "bg-[var(--accent)]" : "bg-[var(--border)]"
                    }`}
                >
                  <div
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 ${autoEnhance ? "translate-x-5" : "translate-x-0.5"
                      }`}
                  />
                </button>
              </div>
            </section>

            {/* ─── Aspect Ratio Selector ─── */}
            <section>
              <label className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Maximize className="h-4 w-4" />
                Output Size
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                {ASPECT_RATIOS.map((size) => (
                  <button
                    key={size.value}
                    onClick={() => setAspectRatio(size.value)}
                    className={`flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-all duration-200 ${aspectRatio === size.value
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--card-hover)]"
                      }`}
                  >
                    <span className={`text-xs font-medium ${aspectRatio === size.value ? "text-[var(--accent)]" : "text-[var(--foreground)]"
                      }`}>
                      {size.label}
                    </span>
                    <span className="text-[10px] text-[var(--muted)]">{size.desc}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={!uploadedImage || !prompt.trim() || isGenerating}
              className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 text-sm font-semibold text-white shadow-xl shadow-indigo-500/25 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {isGenerating ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 transition-transform group-hover:scale-110" />
                    Generate Scene
                  </>
                )}
              </span>
              {!isGenerating && (
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              )}
            </button>

            {/* Error Display */}
            {error && (
              <div className="animate-fade-in flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 px-5 py-4">
                <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-400" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}
          </div>

          {/* ─── Right Column: Gallery ─── */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
                <ImageIcon className="h-4 w-4" />
                Results Gallery
              </label>
              {generatedImages.length > 0 && (
                <button
                  onClick={() => setGeneratedImages([])}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-red-400/10 hover:text-red-400"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            {isGenerating && generatedImages.length === 0 && (
              <div className="grid gap-4 grid-cols-1">
                <div
                  className="animate-shimmer aspect-[4/3] rounded-2xl border border-[var(--border)]"
                >
                  <div className="flex h-full flex-col items-center justify-center gap-3">
                    <div className="animate-pulse-ring h-10 w-10 rounded-full border-2 border-[var(--accent)]/30" />
                    <p className="text-xs text-[var(--muted)]">
                      Generating your scene...
                    </p>
                  </div>
                </div>
              </div>
            )}

            {generatedImages.length > 0 && (
              <div className="grid gap-4 grid-cols-1">
                {generatedImages.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="animate-fade-in group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition-all duration-300 hover:border-[var(--accent)]/40 hover:shadow-xl hover:shadow-indigo-500/10"
                    style={{ animationDelay: `${idx * 0.15}s` }}
                  >
                    <div className="relative">
                      <img
                        src={url}
                        alt={`Generated scene ${idx + 1}`}
                        className="w-full h-auto rounded-t-2xl"
                      />
                      {/* Hover overlay */}
                      <div className="absolute inset-0 flex items-end justify-end bg-gradient-to-t from-black/60 via-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <button
                          onClick={() => handleDownload(url, idx)}
                          className="m-4 flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-md transition-all duration-200 hover:bg-white/20"
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!isGenerating && generatedImages.length === 0 && (
              <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)]/50">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--card-hover)]">
                  <Camera className="h-7 w-7 text-[var(--muted)]" />
                </div>
                <p className="mb-1 text-sm font-medium text-[var(--muted)]">
                  No images yet
                </p>
                <p className="px-8 text-center text-xs text-[var(--muted)]/60">
                  Upload a diecast car photo, pick a scene, and generate!
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ─── Footer ─── */}
      <footer className="border-t border-[var(--border)] mt-16">
        <div className="mx-auto max-w-5xl px-6 py-6 text-center text-xs text-[var(--muted)]">
          Powered by{" "}
          <a
            href="https://fal.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
          >
            Fal.ai
          </a>{" "}
          Flux Pro · Built with Next.js
        </div>
      </footer>
    </div>
  );
}
