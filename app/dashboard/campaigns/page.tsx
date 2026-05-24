"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

type AwarenessSummary = {
  published_campaigns?: number;
  featured_campaigns?: number;
  published_resources?: number;
  featured_resources?: number;
  active_categories?: number;
  draft_campaigns?: number;
  draft_resources?: number;
};

type Pagination<T> = {
  data: T[];
  current_page?: number;
  last_page?: number;
  total?: number;
  per_page?: number;
};

type Creator = {
  id: number;
  name: string;
  email: string;
};

type Campaign = {
  id: number;
  title: string;
  slug?: string;
  description?: string | null;
  campaign_type?: string;
  status?: "draft" | "published" | "archived";
  start_date?: string | null;
  end_date?: string | null;
  banner_image?: string | null;
  is_featured?: boolean;
  contents_count?: number;
  creator?: Creator | null;
  created_at?: string;
};

type ResourceCategory = {
  id: number;
  name: string;
  slug?: string;
  description?: string | null;
  type?: string;
  is_active?: boolean;
  resources_count?: number;
};

type Resource = {
  id: number;
  title: string;
  slug?: string;
  summary?: string | null;
  content?: string | null;
  resource_type?: string;
  status?: "draft" | "published" | "archived";
  is_featured?: boolean;
  views_count?: number;
  thumbnail?: string | null;
  external_url?: string | null;
  media_url?: string | null;
  category?: ResourceCategory | null;
  creator?: Creator | null;
  created_at?: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

export default function CampaignsPage() {
  const router = useRouter();

  const [summary, setSummary] = useState<AwarenessSummary | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [categories, setCategories] = useState<ResourceCategory[]>([]);

  const [statusFilter, setStatusFilter] = useState("");
  const [campaignTypeFilter, setCampaignTypeFilter] = useState("");
  const [resourceSearch, setResourceSearch] = useState("");
  const [resourceTypeFilter, setResourceTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const token = useMemo(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("rhb_token") || "";
  }, []);

  async function apiGet<T>(endpoint: string): Promise<T | null> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      localStorage.removeItem("rhb_token");
      localStorage.removeItem("rhb_user");
      router.push("/");
      return null;
    }

    const result: ApiResponse<T> = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.message || "Request failed.");
    }

    return result.data ?? null;
  }

  async function loadAwarenessData() {
    if (!token) {
      router.push("/");
      return;
    }

    try {
      setErrorMessage("");
      setIsRefreshing(true);

      const campaignParams = new URLSearchParams();

      if (statusFilter) {
        campaignParams.set("status", statusFilter);
      }

      if (campaignTypeFilter) {
        campaignParams.set("campaign_type", campaignTypeFilter);
      }

      const resourceParams = new URLSearchParams();

      if (resourceSearch.trim()) {
        resourceParams.set("search", resourceSearch.trim());
      }

      if (resourceTypeFilter) {
        resourceParams.set("resource_type", resourceTypeFilter);
      }

      if (categoryFilter) {
        resourceParams.set("resource_category_id", categoryFilter);
      }

      const [
        summaryData,
        campaignData,
        resourceData,
        categoryData,
      ] = await Promise.all([
        apiGet<AwarenessSummary>("/awareness/summary"),
        apiGet<Pagination<Campaign>>(
          `/awareness/campaigns${
            campaignParams.toString() ? `?${campaignParams.toString()}` : ""
          }`
        ),
        apiGet<Pagination<Resource>>(
          `/awareness/resources${
            resourceParams.toString() ? `?${resourceParams.toString()}` : ""
          }`
        ),
        apiGet<ResourceCategory[]>("/awareness/categories"),
      ]);

      setSummary(summaryData);
      setCampaigns(campaignData?.data || []);
      setResources(resourceData?.data || []);
      setCategories(categoryData || []);
    } catch (error) {
      console.error("Awareness fetch error:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to load awareness data."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    loadAwarenessData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleApplyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loadAwarenessData();
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-[2rem] bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/10 lg:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">
              Campaign & Awareness
            </p>

            <h1 className="mt-3 text-3xl font-black leading-tight md:text-4xl">
              Educational Campaigns and Awareness
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
              Manage addiction awareness campaigns, educational resources,
              categories, and digital content promoting alcohol-free and
              drug-free living.
            </p>
          </div>

          <button
            type="button"
            onClick={loadAwarenessData}
            disabled={isRefreshing}
            className="w-fit rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-bold text-white hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-cyan-300"
          >
            {isRefreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>
      </section>

      {/* Error */}
      {errorMessage && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Loading */}
      {isLoading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-bold text-slate-600">
            Loading awareness data...
          </p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Campaigns"
              value={summary?.published_campaigns ?? 0}
              icon="📢"
              note="Published awareness campaigns"
            />

            <StatCard
              title="Featured"
              value={summary?.featured_campaigns ?? 0}
              icon="⭐"
              note="Featured published campaigns"
            />

            <StatCard
              title="Resources"
              value={summary?.published_resources ?? 0}
              icon="📚"
              note="Published educational resources"
            />

            <StatCard
              title="Featured Resources"
              value={summary?.featured_resources ?? 0}
              icon="🌟"
              note="Featured recovery resources"
            />

            <StatCard
              title="Categories"
              value={summary?.active_categories ?? 0}
              icon="🗂️"
              note="Active resource categories"
            />
          </section>

          {/* Admin extra stats */}
          {(summary?.draft_campaigns !== undefined ||
            summary?.draft_resources !== undefined) && (
            <section className="grid gap-5 md:grid-cols-2">
              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
                <p className="text-sm font-semibold text-amber-700">
                  Draft Campaigns
                </p>
                <h2 className="mt-2 text-3xl font-black text-amber-900">
                  {summary?.draft_campaigns ?? 0}
                </h2>
              </div>

              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
                <p className="text-sm font-semibold text-amber-700">
                  Draft Resources
                </p>
                <h2 className="mt-2 text-3xl font-black text-amber-900">
                  {summary?.draft_resources ?? 0}
                </h2>
              </div>
            </section>
          )}

          {/* Filters */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-black text-slate-900">
                Filters
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Filter campaigns and resources using the same query fields from
                your Laravel controller.
              </p>
            </div>

            <form
              onSubmit={handleApplyFilters}
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-5"
            >
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              >
                <option value="">All Campaign Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>

              <select
                value={campaignTypeFilter}
                onChange={(event) =>
                  setCampaignTypeFilter(event.target.value)
                }
                className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              >
                <option value="">All Campaign Types</option>
                <option value="alcohol_awareness">Alcohol Awareness</option>
                <option value="drug_prevention">Drug Prevention</option>
                <option value="mental_health">Mental Health</option>
                <option value="youth_recovery">Youth Recovery</option>
                <option value="community_support">Community Support</option>
                <option value="general">General</option>
              </select>

              <input
                type="search"
                value={resourceSearch}
                onChange={(event) => setResourceSearch(event.target.value)}
                placeholder="Search resources..."
                className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />

              <select
                value={resourceTypeFilter}
                onChange={(event) =>
                  setResourceTypeFilter(event.target.value)
                }
                className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              >
                <option value="">All Resource Types</option>
                <option value="article">Article</option>
                <option value="video">Video</option>
                <option value="audio">Audio</option>
                <option value="guide">Guide</option>
                <option value="tip">Tip</option>
                <option value="external_link">External Link</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="rounded-2xl bg-cyan-600 px-5 py-3 text-sm font-bold text-white hover:bg-cyan-700 md:col-span-2 xl:col-span-5"
              >
                Apply Filters
              </button>
            </form>
          </section>

          {/* Campaigns */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Campaigns
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Latest awareness campaigns from the backend.
                </p>
              </div>

              <button
                type="button"
                className="w-fit rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800"
              >
                + New Campaign
              </button>
            </div>

            {campaigns.length === 0 ? (
              <EmptyState message="No campaigns found." />
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {campaigns.map((campaign) => (
                  <article
                    key={campaign.id}
                    className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50"
                  >
                    {campaign.banner_image ? (
                      <img
                        src={campaign.banner_image}
                        alt={campaign.title}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-48 w-full items-center justify-center bg-cyan-50 text-5xl">
                        📢
                      </div>
                    )}

                    <div className="p-5">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <StatusBadge status={campaign.status || "draft"} />

                        {campaign.is_featured && (
                          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                            Featured
                          </span>
                        )}

                        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                          {formatLabel(campaign.campaign_type || "general")}
                        </span>
                      </div>

                      <h3 className="text-lg font-black text-slate-900">
                        {campaign.title}
                      </h3>

                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                        {campaign.description || "No description provided."}
                      </p>

                      <div className="mt-4 grid gap-3 text-sm text-slate-500 sm:grid-cols-2">
                        <p>
                          <span className="font-bold text-slate-700">
                            Contents:
                          </span>{" "}
                          {campaign.contents_count ?? 0}
                        </p>

                        <p>
                          <span className="font-bold text-slate-700">
                            Creator:
                          </span>{" "}
                          {campaign.creator?.name || "N/A"}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Resources and Categories */}
          <section className="grid gap-6 xl:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
              <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Educational Resources
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Articles, videos, guides, tips, and external recovery links.
                  </p>
                </div>

                <button
                  type="button"
                  className="w-fit rounded-2xl bg-cyan-600 px-5 py-3 text-sm font-bold text-white hover:bg-cyan-700"
                >
                  + New Resource
                </button>
              </div>

              {resources.length === 0 ? (
                <EmptyState message="No resources found." />
              ) : (
                <div className="space-y-4">
                  {resources.map((resource) => (
                    <article
                      key={resource.id}
                      className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
                    >
                      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                        <div>
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <StatusBadge status={resource.status || "draft"} />

                            {resource.is_featured && (
                              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                                Featured
                              </span>
                            )}

                            <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-700">
                              {formatLabel(resource.resource_type || "article")}
                            </span>
                          </div>

                          <h3 className="text-lg font-black text-slate-900">
                            {resource.title}
                          </h3>

                          <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                            {resource.summary || "No summary provided."}
                          </p>

                          <p className="mt-3 text-sm text-slate-500">
                            Category:{" "}
                            <span className="font-bold text-slate-700">
                              {resource.category?.name || "Uncategorized"}
                            </span>
                          </p>
                        </div>

                        <div className="rounded-2xl bg-white px-4 py-3 text-center">
                          <p className="text-xs font-bold text-slate-400">
                            Views
                          </p>
                          <p className="text-xl font-black text-slate-900">
                            {resource.views_count ?? 0}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-black text-slate-900">
                Categories
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Active resource categories.
              </p>

              <div className="mt-6 space-y-3">
                {categories.length === 0 ? (
                  <EmptyState message="No categories found." />
                ) : (
                  categories.map((category) => (
                    <div
                      key={category.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-black text-slate-900">
                            {category.name}
                          </h3>

                          <p className="mt-1 text-xs font-semibold text-slate-500">
                            {formatLabel(category.type || "general")}
                          </p>
                        </div>

                        <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-700">
                          {category.resources_count ?? 0}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </aside>
          </section>
        </>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  note,
}: {
  title: string;
  value: number;
  icon: string;
  note: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>

          <h2 className="mt-2 text-3xl font-black text-slate-900">{value}</h2>
        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-2xl">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-sm font-semibold text-slate-500">{note}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const style =
    status === "published"
      ? "bg-emerald-100 text-emerald-700"
      : status === "archived"
      ? "bg-slate-200 text-slate-700"
      : "bg-amber-100 text-amber-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${style}`}>
      {formatLabel(status)}
    </span>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
      <p className="text-sm font-bold text-slate-500">{message}</p>
    </div>
  );
}

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}