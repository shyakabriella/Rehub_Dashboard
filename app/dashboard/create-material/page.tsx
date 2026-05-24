"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

type CreatedResource = {
  id: number;
  title: string;
  summary?: string | null;
  content?: string | null;
  resource_type?: string;
  status?: string;
  is_featured?: boolean;
  thumbnail?: string | null;
  thumbnail_url?: string | null;
  media_url?: string | null;
  external_url?: string | null;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  API_BASE_URL.replace("/api", "");

export default function CreateMaterialPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [resourceType, setResourceType] = useState("article");
  const [externalUrl, setExternalUrl] = useState("");
  const [status, setStatus] = useState("published");
  const [isFeatured, setIsFeatured] = useState(false);

  const [mediaFile, setMediaFile] = useState<File | null>(null);

  const [createdMaterial, setCreatedMaterial] =
    useState<CreatedResource | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const mediaPreview = useMemo(() => {
    if (!mediaFile) return "";
    return URL.createObjectURL(mediaFile);
  }, [mediaFile]);

  const mediaIsImage = mediaFile?.type.startsWith("image/") || false;
  const mediaIsVideo = mediaFile?.type.startsWith("video/") || false;
  const mediaIsAudio = mediaFile?.type.startsWith("audio/") || false;
  const mediaIsPdf = mediaFile?.type === "application/pdf";

  function getToken() {
    if (typeof window === "undefined") return "";

    return (
      localStorage.getItem("rhb_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("auth_token") ||
      localStorage.getItem("access_token") ||
      ""
    );
  }

  function handleUnauthenticated() {
    localStorage.removeItem("rhb_token");
    localStorage.removeItem("rhb_user");
    localStorage.removeItem("token");
    localStorage.removeItem("auth_token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    router.push("/");
  }

  function resetForm() {
    setTitle("");
    setSummary("");
    setContent("");
    setResourceType("article");
    setExternalUrl("");
    setMediaFile(null);
    setStatus("published");
    setIsFeatured(false);
  }

  function formatApiError(data: unknown, fallback: string) {
    if (!data || typeof data !== "object") return fallback;

    const errorData = data as Record<string, unknown>;

    if (typeof errorData.error === "string") {
      return errorData.error;
    }

    const messages: string[] = [];

    Object.values(errorData).forEach((value) => {
      if (Array.isArray(value)) {
        messages.push(...value.map(String));
      } else if (typeof value === "string") {
        messages.push(value);
      }
    });

    return messages.length > 0 ? messages.join(" ") : fallback;
  }

  function resolveFileUrl(value?: string | null) {
    if (!value) return "";

    if (value.startsWith("http://") || value.startsWith("https://")) {
      return value;
    }

    if (value.startsWith("/storage")) {
      return `${APP_URL}${value}`;
    }

    if (value.startsWith("storage/")) {
      return `${APP_URL}/${value}`;
    }

    return `${APP_URL}/storage/${value}`;
  }

  function handleMediaChange(fileList: FileList | null) {
    const file = fileList?.[0];

    if (!file) {
      setMediaFile(null);
      return;
    }

    const allowed =
      file.type.startsWith("image/") ||
      file.type.startsWith("video/") ||
      file.type.startsWith("audio/") ||
      file.type === "application/pdf";

    if (!allowed) {
      setErrorMessage("Media must be image, video, audio, or PDF.");
      return;
    }

    setErrorMessage("");
    setMediaFile(file);
  }

  async function handleCreateMaterial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");
    setCreatedMaterial(null);

    if (!title.trim()) {
      setErrorMessage("Please enter material title.");
      return;
    }

    if (!summary.trim()) {
      setErrorMessage("Please enter short summary.");
      return;
    }

    if (!content.trim()) {
      setErrorMessage("Please enter material content.");
      return;
    }

    const token = getToken();

    if (!token) {
      handleUnauthenticated();
      return;
    }

    try {
      setIsSubmitting(true);

      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("summary", summary.trim());
      formData.append("content", content.trim());
      formData.append("resource_type", resourceType);
      formData.append("status", status);
      formData.append("is_featured", isFeatured ? "1" : "0");

      if (externalUrl.trim()) {
        formData.append("external_url", externalUrl.trim());
      }

      if (mediaFile) {
        formData.append("media", mediaFile);
      }

      const response = await fetch(`${API_BASE_URL}/awareness/resources`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.status === 401) {
        handleUnauthenticated();
        return;
      }

      const result: ApiResponse<CreatedResource> = await response.json();

      if (!response.ok || result.success === false) {
        setErrorMessage(
          formatApiError(
            result.data,
            result.message || "Failed to create material."
          )
        );
        return;
      }

      setCreatedMaterial(result.data || null);
      setSuccessMessage("Material created successfully ✅");
      resetForm();
    } catch (error) {
      console.error("Create material error:", error);
      setErrorMessage("Cannot connect to server. Make sure Laravel is running.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const savedMediaUrl = resolveFileUrl(createdMaterial?.media_url);

  const savedCoverUrl =
    resolveFileUrl(createdMaterial?.thumbnail_url || createdMaterial?.thumbnail) ||
    savedMediaUrl;

  const savedCoverIsImage = savedCoverUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i);
  const savedMediaIsVideo = savedMediaUrl.match(/\.(mp4|webm|ogg)$/i);
  const savedMediaIsAudio = savedMediaUrl.match(/\.(mp3|wav|ogg)$/i);
  const savedMediaIsImage = savedMediaUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i);

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/10 lg:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">
          Create Material
        </p>

        <h1 className="mt-3 text-3xl font-black leading-tight md:text-4xl">
          Create Educational Recovery Material 📚
        </h1>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
          Upload learning materials such as articles, guides, tips, videos,
          audio, images, PDFs, or external recovery links. If the uploaded media
          is an image, it will be used as the cover image.
        </p>
      </section>

      {errorMessage && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-700">
          {successMessage}
        </div>
      )}

      {createdMaterial && (
        <section className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
            Saved Material Preview
          </p>

          <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
            {savedCoverUrl && savedCoverIsImage ? (
              <img
                src={savedCoverUrl}
                alt={createdMaterial.title}
                className="h-56 w-full object-cover"
              />
            ) : (
              <div className="flex h-56 w-full items-center justify-center bg-cyan-50 text-6xl">
                📚
              </div>
            )}

            <div className="p-5">
              <div className="mb-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-700">
                  {formatLabel(createdMaterial.resource_type || "article")}
                </span>

                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  {formatLabel(createdMaterial.status || "published")}
                </span>

                {createdMaterial.is_featured && (
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                    Featured
                  </span>
                )}
              </div>

              <h2 className="text-xl font-black text-slate-900">
                {createdMaterial.title}
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                {createdMaterial.summary || "No summary saved."}
              </p>

              {savedMediaUrl && (
                <div className="mt-5">
                  <p className="mb-2 text-sm font-bold text-slate-700">
                    Uploaded Media
                  </p>

                  {savedMediaIsVideo ? (
                    <video
                      controls
                      src={savedMediaUrl}
                      className="w-full rounded-2xl border border-slate-200"
                    />
                  ) : savedMediaIsAudio ? (
                    <audio controls src={savedMediaUrl} className="w-full" />
                  ) : savedMediaIsImage ? (
                    <img
                      src={savedMediaUrl}
                      alt="Uploaded media"
                      className="max-h-80 w-full rounded-2xl object-cover"
                    />
                  ) : (
                    <a
                      href={savedMediaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-cyan-700 hover:text-cyan-800"
                    >
                      Open uploaded file
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6">
            <h2 className="text-xl font-black text-slate-900">
              Material Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Fill the form below and upload your material file directly from
              your computer.
            </p>
          </div>

          <form onSubmit={handleCreateMaterial} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Material Title <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Example: How to Handle Alcohol Cravings"
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Resource Type
              </label>

              <select
                value={resourceType}
                onChange={(event) => setResourceType(event.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              >
                <option value="article">Article</option>
                <option value="video">Video</option>
                <option value="audio">Audio</option>
                <option value="guide">Guide</option>
                <option value="tip">Tip</option>
                <option value="external_link">External Link</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Short Summary <span className="text-red-500">*</span>
              </label>

              <textarea
                rows={3}
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                placeholder="Write a short summary of this material..."
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Full Content <span className="text-red-500">*</span>
              </label>

              <textarea
                rows={10}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Write the full educational content here..."
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-900 outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Upload Media File
              </label>

              <input
                type="file"
                accept="image/*,video/*,audio/*,application/pdf"
                onChange={(event) => handleMediaChange(event.target.files)}
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none file:mr-4 file:rounded-xl file:border-0 file:bg-cyan-600 file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-cyan-700"
              />

              <p className="mt-2 text-xs text-slate-500">
                Upload image, video, audio, or PDF. If you upload an image, it
                will become the material cover image.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                External URL
              </label>

              <input
                type="url"
                value={externalUrl}
                onChange={(event) => setExternalUrl(event.target.value)}
                placeholder="Optional external reference link"
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-slate-700">
                    Featured Material
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Show this material as important.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(event) => setIsFeatured(event.target.checked)}
                  className="h-5 w-5"
                />
              </label>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-2xl bg-cyan-600 px-6 py-3 text-sm font-bold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:bg-cyan-300"
              >
                {isSubmitting ? "Creating..." : "Create Material"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Clear Form
              </button>
            </div>
          </form>
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-900">
              Live Preview
            </h2>

            <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
              {mediaPreview && mediaIsImage ? (
                <img
                  src={mediaPreview}
                  alt={title || "Material cover"}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-44 w-full items-center justify-center bg-cyan-50 text-5xl">
                  {mediaIsVideo ? "🎬" : mediaIsAudio ? "🎧" : mediaIsPdf ? "📄" : "📚"}
                </div>
              )}

              <div className="p-5">
                <div className="mb-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-700">
                    {formatLabel(resourceType)}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      status === "published"
                        ? "bg-emerald-100 text-emerald-700"
                        : status === "archived"
                        ? "bg-slate-200 text-slate-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {formatLabel(status)}
                  </span>

                  {isFeatured && (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                      Featured
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-black text-slate-900">
                  {title || "Material title will appear here"}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {summary || "Short summary will appear here."}
                </p>

                {mediaFile && (
                  <div className="mt-4 rounded-2xl bg-white p-3">
                    <p className="text-xs font-bold text-slate-500">
                      Selected media:
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {mediaFile.name}
                    </p>

                    {mediaPreview && mediaIsImage && (
                      <img
                        src={mediaPreview}
                        alt="Selected media preview"
                        className="mt-3 max-h-40 w-full rounded-xl object-cover"
                      />
                    )}

                    {mediaPreview && mediaIsVideo && (
                      <video
                        controls
                        src={mediaPreview}
                        className="mt-3 w-full rounded-xl"
                      />
                    )}

                    {mediaPreview && mediaIsAudio && (
                      <audio controls src={mediaPreview} className="mt-3 w-full" />
                    )}

                    {mediaIsPdf && (
                      <p className="mt-3 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700">
                        PDF selected. It will be saved as downloadable material.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-cyan-200 bg-cyan-50 p-6">
            <h2 className="text-lg font-black text-slate-900">
              Cover Image Notice
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-700">
              The cover image now comes from <b>Upload Media File</b>. When the
              media file is an image, it displays as the material cover.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}

function formatLabel(value: string) {
  if (!value) return "N/A";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}