"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type CommunityGroup = {
  id: number;
  name: string;
  slug?: string;
  description?: string | null;
  category?: string;
  is_active: boolean;
  posts_count?: number;
  created_at?: string;
};

type CommunityPost = {
  id: number;
  title?: string | null;
  body: string;
  mood_tag?: string;
  status?: string;
  support_count?: number;
  comments_count?: number;
  created_at?: string;
  group?: {
    id: number;
    name: string;
  };
  user?: {
    id: number;
    name?: string;
    anonymous_name?: string;
  };
};

type CommunitySummary = {
  total_active_groups: number;
  total_published_posts: number;
  my_posts: number;
  my_comments: number;
  my_reports: number;
  pending_reports: number | null;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

/*
|--------------------------------------------------------------------------
| Login Path
|--------------------------------------------------------------------------
| Your login page looks like it is app/page.tsx, so "/" is correct.
| If your login page is /login, change this to "/login".
*/
const LOGIN_PATH = "/";

const categories = [
  "alcohol_recovery",
  "drug_recovery",
  "youth_support",
  "daily_motivation",
  "relapse_prevention",
  "mental_health",
  "general",
];

function pretty(value?: string | null) {
  if (!value) return "General";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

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

function clearAuthStorage() {
  if (typeof window === "undefined") return;

  localStorage.removeItem("rhb_token");
  localStorage.removeItem("rhb_user");

  localStorage.removeItem("token");
  localStorage.removeItem("auth_token");
  localStorage.removeItem("access_token");

  localStorage.removeItem("user");
  localStorage.removeItem("auth_user");
  localStorage.removeItem("user_data");
}

async function apiRequest(path: string, options: RequestInit = {}) {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const json = await response.json().catch(() => null);

  if (response.status === 401) {
    clearAuthStorage();
    throw new Error("Unauthenticated. Please login again.");
  }

  if (!response.ok) {
    const message =
      json?.message ||
      json?.error ||
      json?.data?.error ||
      "Request failed. Please try again.";

    throw new Error(message);
  }

  return json?.data ?? json;
}

function getPaginatedItems<T>(payload: any): T[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;

  return [];
}

export default function CommunityPage() {
  const router = useRouter();

  const [summary, setSummary] = useState<CommunitySummary | null>(null);
  const [groups, setGroups] = useState<CommunityGroup[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "general",
    is_active: true,
  });

  const totalPosts = useMemo(() => {
    return posts.length;
  }, [posts]);

  function goToLogin() {
    clearAuthStorage();
    router.replace(LOGIN_PATH);
  }

  async function loadCommunity() {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        setError("You are not logged in. Please login again.");
        setLoading(false);
        return;
      }

      const [summaryData, groupData, postData] = await Promise.all([
        apiRequest("/community/summary").catch((err) => {
          if (String(err?.message || "").includes("Unauthenticated")) {
            throw err;
          }

          return null;
        }),

        apiRequest("/community/groups").catch((err) => {
          if (String(err?.message || "").includes("Unauthenticated")) {
            throw err;
          }

          return [];
        }),

        apiRequest("/community/posts").catch((err) => {
          if (String(err?.message || "").includes("Unauthenticated")) {
            throw err;
          }

          return null;
        }),
      ]);

      setSummary(summaryData);

      setGroups(
        Array.isArray(groupData)
          ? groupData
          : getPaginatedItems<CommunityGroup>(groupData)
      );

      setPosts(getPaginatedItems<CommunityPost>(postData));
    } catch (err: any) {
      const message = err?.message || "Failed to load community data.";

      setError(message);

      if (message.includes("Unauthenticated")) {
        setTimeout(() => {
          goToLogin();
        }, 800);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCommunity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createGroup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const token = getToken();

    if (!token) {
      setError("You are not logged in. Please login again.");
      goToLogin();
      return;
    }

    if (!form.name.trim()) {
      setError("Group name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await apiRequest("/community/groups", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim() || null,
          category: form.category,
          is_active: form.is_active,
        }),
      });

      setForm({
        name: "",
        description: "",
        category: "general",
        is_active: true,
      });

      setSuccess("Community group created successfully.");
      await loadCommunity();
    } catch (err: any) {
      const message = err?.message || "Could not create group.";

      setError(message);

      if (message.includes("Unauthenticated")) {
        setTimeout(() => {
          goToLogin();
        }, 800);
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleGroup(group: CommunityGroup) {
    const token = getToken();

    if (!token) {
      setError("You are not logged in. Please login again.");
      goToLogin();
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await apiRequest(`/community/groups/${group.id}`, {
        method: "PUT",
        body: JSON.stringify({
          is_active: !group.is_active,
        }),
      });

      setSuccess(
        group.is_active
          ? "Group has been deactivated."
          : "Group has been activated."
      );

      await loadCommunity();
    } catch (err: any) {
      const message = err?.message || "Could not update group.";

      setError(message);

      if (message.includes("Unauthenticated")) {
        setTimeout(() => {
          goToLogin();
        }, 800);
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteGroup(group: CommunityGroup) {
    const token = getToken();

    if (!token) {
      setError("You are not logged in. Please login again.");
      goToLogin();
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${group.name}"?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await apiRequest(`/community/groups/${group.id}`, {
        method: "DELETE",
      });

      setSuccess("Community group deleted successfully.");
      await loadCommunity();
    } catch (err: any) {
      const message = err?.message || "Could not delete group.";

      setError(message);

      if (message.includes("Unauthenticated")) {
        setTimeout(() => {
          goToLogin();
        }, 800);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-7xl">
          <p className="text-slate-600">Loading community module...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
            Community Support
          </p>

          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-950">
                Anonymous Peer-to-Peer Community
              </h1>

              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                Admin can create recovery support groups here. Mobile users will
                choose one active group before creating a community post.
              </p>
            </div>

            <button
              type="button"
              onClick={loadCommunity}
              className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>
        </section>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>

              {error.toLowerCase().includes("login") ||
              error.toLowerCase().includes("unauthenticated") ? (
                <button
                  type="button"
                  onClick={goToLogin}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
                >
                  Go to Login
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
            {success}
          </div>
        ) : null}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Active Groups
            </p>

            <p className="mt-3 text-3xl font-extrabold text-slate-950">
              {summary?.total_active_groups ??
                groups.filter((group) => group.is_active).length}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Published Posts
            </p>

            <p className="mt-3 text-3xl font-extrabold text-slate-950">
              {summary?.total_published_posts ?? totalPosts}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Pending Reports
            </p>

            <p className="mt-3 text-3xl font-extrabold text-slate-950">
              {summary?.pending_reports ?? 0}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">All Groups</p>

            <p className="mt-3 text-3xl font-extrabold text-slate-950">
              {groups.length}
            </p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[420px_1fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-950">
              Create Community Group
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              This group will appear on the mobile app when active.
            </p>

            <form onSubmit={createGroup} className="mt-5 space-y-4">
              <div>
                <label className="text-sm font-bold text-slate-700">
                  Group Name
                </label>

                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Example: Daily Motivation"
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-slate-700">
                  Category
                </label>

                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      category: e.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {pretty(category)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-bold text-slate-700">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Short explanation about this group..."
                  rows={5}
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                />
              </div>

              <label className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      is_active: e.target.checked,
                    }))
                  }
                />

                <span className="text-sm font-bold text-slate-700">
                  Active group
                </span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-2xl bg-emerald-700 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Create Group"}
              </button>
            </form>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-950">
              Community Groups
            </h2>

            <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Group</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Posts</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {groups.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No community groups yet. Create the first group.
                      </td>
                    </tr>
                  ) : (
                    groups.map((group) => (
                      <tr key={group.id}>
                        <td className="px-4 py-4">
                          <p className="font-extrabold text-slate-900">
                            {group.name}
                          </p>

                          <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                            {group.description || "No description"}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-slate-600">
                          {pretty(group.category)}
                        </td>

                        <td className="px-4 py-4 font-bold text-slate-700">
                          {group.posts_count ?? 0}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              group.is_active
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {group.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => toggleGroup(group)}
                              disabled={saving}
                              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                            >
                              {group.is_active ? "Deactivate" : "Activate"}
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteGroup(group)}
                              disabled={saving}
                              className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-60"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-extrabold text-slate-950">
            Latest Community Posts
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {posts.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">
                No posts yet.
              </div>
            ) : (
              posts.slice(0, 9).map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50 p-5"
                >
                  <p className="text-xs font-bold uppercase text-emerald-700">
                    {post.group?.name || "Community Group"}
                  </p>

                  <h3 className="mt-2 font-extrabold text-slate-950">
                    {post.title || "Community Post"}
                  </h3>

                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                    {post.body}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-slate-500">
                    <span>{pretty(post.mood_tag)}</span>
                    <span>•</span>
                    <span>{post.status || "published"}</span>
                    <span>•</span>
                    <span>{post.support_count ?? 0} support</span>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}