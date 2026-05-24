"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

type Pagination<T> = {
  data: T[];
  current_page?: number;
  last_page?: number;
  total?: number;
  per_page?: number;
};

type MoodUser = {
  id: number;
  name: string;
  email: string;
};

type MoodBreakdown = {
  mood?: string;
  sleep_quality?: string;
  total: number;
};

type MoodLog = {
  id: number;
  user_id?: number;
  user?: MoodUser | null;
  mood: string;
  stress_level?: number | null;
  craving_level?: number | null;
  energy_level?: number | null;
  sleep_quality?: string | null;
  had_craving?: boolean;
  main_trigger?: string | null;
  notes?: string | null;
  logged_date: string;
  created_at?: string;
};

type MoodSummary = {
  scope?: "all_users" | "my_logs";
  total_logs?: number;
  latest_log?: MoodLog | null;
  average_stress_level?: number;
  average_craving_level?: number;
  average_energy_level?: number;
  high_craving_days?: number;
  total_had_craving?: number;
  mood_breakdown?: MoodBreakdown[];
  sleep_quality_breakdown?: MoodBreakdown[];
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

const moodOptions = [
  "happy",
  "sad",
  "stressed",
  "anxious",
  "angry",
  "hopeful",
  "tired",
  "calm",
  "lonely",
  "motivated",
];

export default function MoodLogsPage() {
  const router = useRouter();

  const [summary, setSummary] = useState<MoodSummary | null>(null);
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [todayMoodLogs, setTodayMoodLogs] = useState<MoodLog[]>([]);

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [moodFilter, setMoodFilter] = useState("");
  const [hadCravingFilter, setHadCravingFilter] = useState("");
  const [userIdFilter, setUserIdFilter] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function getToken() {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("rhb_token") || "";
  }

  async function apiGet<T>(endpoint: string): Promise<T | null> {
    const token = getToken();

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

  function buildMoodLogQuery() {
    const params = new URLSearchParams();

    if (dateFrom) params.set("date_from", dateFrom);
    if (dateTo) params.set("date_to", dateTo);
    if (moodFilter) params.set("mood", moodFilter);
    if (hadCravingFilter) params.set("had_craving", hadCravingFilter);
    if (userIdFilter.trim()) params.set("user_id", userIdFilter.trim());

    params.set("per_page", "30");

    return params.toString();
  }

  function buildSummaryQuery() {
    const params = new URLSearchParams();

    if (dateFrom) params.set("date_from", dateFrom);
    if (dateTo) params.set("date_to", dateTo);
    if (userIdFilter.trim()) params.set("user_id", userIdFilter.trim());

    return params.toString();
  }

  function normalizeTodayData(data: MoodLog | Pagination<MoodLog> | null) {
    if (!data) return [];

    if ("data" in data && Array.isArray(data.data)) {
      return data.data;
    }

    return [data as MoodLog];
  }

  async function loadMoodData() {
    const token = getToken();

    if (!token) {
      router.push("/");
      return;
    }

    try {
      setErrorMessage("");
      setIsRefreshing(true);

      const moodLogQuery = buildMoodLogQuery();
      const summaryQuery = buildSummaryQuery();

      const [summaryData, logsData] = await Promise.all([
        apiGet<MoodSummary>(
          `/mood-logs/summary${summaryQuery ? `?${summaryQuery}` : ""}`
        ),
        apiGet<Pagination<MoodLog>>(
          `/mood-logs${moodLogQuery ? `?${moodLogQuery}` : ""}`
        ),
      ]);

      setSummary(summaryData);
      setMoodLogs(logsData?.data || []);

      try {
        const todayData = await apiGet<MoodLog | Pagination<MoodLog>>(
          "/mood-logs/today"
        );

        setTodayMoodLogs(normalizeTodayData(todayData));
      } catch {
        setTodayMoodLogs([]);
      }
    } catch (error) {
      console.error("Mood logs fetch error:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to load mood logs."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    loadMoodData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleApplyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loadMoodData();
  }

  function resetFilters() {
    setDateFrom("");
    setDateTo("");
    setMoodFilter("");
    setHadCravingFilter("");
    setUserIdFilter("");

    setTimeout(() => {
      loadMoodData();
    }, 0);
  }

  const scopeLabel =
    summary?.scope === "all_users"
      ? "Admin View: All Users"
      : "My Mood Logs";

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-[2rem] bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/10 lg:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">
              Mood Logs
            </p>

            <h1 className="mt-3 text-3xl font-black leading-tight md:text-4xl">
              Daily Mood and Craving Logs
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
              Track mood, stress level, craving level, energy, sleep quality,
              triggers, and user notes. Admin can view all users&apos; mood logs,
              while normal users only view their own records.
            </p>

            <div className="mt-5 inline-flex rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-sm font-bold text-cyan-100">
              {scopeLabel}
            </div>
          </div>

          <button
            type="button"
            onClick={loadMoodData}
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

      {isLoading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-bold text-slate-600">
            Loading mood logs...
          </p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Total Logs"
              value={summary?.total_logs ?? 0}
              icon="📝"
              note="Total mood logs recorded"
            />

            <StatCard
              title="Today Logs"
              value={todayMoodLogs.length}
              icon="📅"
              note="Mood logs submitted today"
            />

            <StatCard
              title="Avg Stress"
              value={summary?.average_stress_level ?? 0}
              icon="😟"
              note="Average stress level out of 10"
            />

            <StatCard
              title="Avg Craving"
              value={summary?.average_craving_level ?? 0}
              icon="🌊"
              note="Average craving level out of 10"
            />

            <StatCard
              title="High Craving"
              value={summary?.high_craving_days ?? 0}
              icon="⚠️"
              note="Days with craving level above 7"
            />
          </section>

          {/* Filters */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-black text-slate-900">
                Filter Mood Logs
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Admin can leave User ID empty to see all users, or enter a user
                ID to filter one user.
              </p>
            </div>

            <form
              onSubmit={handleApplyFilters}
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-6"
            >
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Date From
                </label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(event) => setDateFrom(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Date To
                </label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(event) => setDateTo(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Mood
                </label>
                <select
                  value={moodFilter}
                  onChange={(event) => setMoodFilter(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                >
                  <option value="">All Mood</option>
                  {moodOptions.map((mood) => (
                    <option key={mood} value={mood}>
                      {formatLabel(mood)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Had Craving
                </label>
                <select
                  value={hadCravingFilter}
                  onChange={(event) =>
                    setHadCravingFilter(event.target.value)
                  }
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                >
                  <option value="">All</option>
                  <option value="1">Yes</option>
                  <option value="0">No</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  User ID
                </label>
                <input
                  type="number"
                  value={userIdFilter}
                  onChange={(event) => setUserIdFilter(event.target.value)}
                  placeholder="Admin only"
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div className="flex items-end gap-3">
                <button
                  type="submit"
                  className="flex-1 rounded-2xl bg-cyan-600 px-5 py-3 text-sm font-bold text-white hover:bg-cyan-700"
                >
                  Apply
                </button>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
            </form>
          </section>

          {/* Main grid */}
          <section className="grid gap-6 xl:grid-cols-3">
            {/* Logs table/list */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
              <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Mood Log Records
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Latest mood logs from your backend API.
                  </p>
                </div>

                <button
                  type="button"
                  className="w-fit rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800"
                >
                  + Add Mood Log
                </button>
              </div>

              {moodLogs.length === 0 ? (
                <EmptyState message="No mood logs found." />
              ) : (
                <div className="space-y-4">
                  {moodLogs.map((log) => (
                    <article
                      key={log.id}
                      className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
                    >
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div className="min-w-0 flex-1">
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-700">
                              {moodIcon(log.mood)} {formatLabel(log.mood)}
                            </span>

                            {log.had_craving ? (
                              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                                Had craving
                              </span>
                            ) : (
                              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                                No craving
                              </span>
                            )}

                            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                              {formatDate(log.logged_date)}
                            </span>
                          </div>

                          <h3 className="text-lg font-black text-slate-900">
                            {log.user?.name
                              ? `${log.user.name}'s mood log`
                              : `Mood Log #${log.id}`}
                          </h3>

                          {log.user?.email && (
                            <p className="mt-1 text-sm text-slate-500">
                              {log.user.email}
                            </p>
                          )}

                          <p className="mt-3 text-sm leading-6 text-slate-600">
                            {log.notes || "No notes provided."}
                          </p>

                          {log.main_trigger && (
                            <p className="mt-3 text-sm text-slate-500">
                              Main trigger:{" "}
                              <span className="font-bold text-slate-700">
                                {log.main_trigger}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="grid min-w-[260px] grid-cols-2 gap-3">
                          <LevelBox
                            title="Stress"
                            value={log.stress_level ?? 0}
                            icon="😟"
                          />

                          <LevelBox
                            title="Craving"
                            value={log.craving_level ?? 0}
                            icon="🌊"
                          />

                          <LevelBox
                            title="Energy"
                            value={log.energy_level ?? 0}
                            icon="⚡"
                          />

                          <div className="rounded-2xl bg-white p-4 text-center">
                            <p className="text-xs font-bold text-slate-400">
                              Sleep
                            </p>
                            <p className="mt-1 text-sm font-black text-slate-900">
                              {formatLabel(log.sleep_quality || "N/A")}
                            </p>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-black text-slate-900">
                  Latest Log
                </h2>

                {summary?.latest_log ? (
                  <div className="mt-5 rounded-2xl bg-slate-50 p-5">
                    <div className="text-4xl">
                      {moodIcon(summary.latest_log.mood)}
                    </div>

                    <h3 className="mt-3 text-lg font-black text-slate-900">
                      {formatLabel(summary.latest_log.mood)}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {formatDate(summary.latest_log.logged_date)}
                    </p>

                    {summary.latest_log.user?.name && (
                      <p className="mt-3 text-sm font-bold text-cyan-700">
                        {summary.latest_log.user.name}
                      </p>
                    )}

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {summary.latest_log.notes || "No notes provided."}
                    </p>
                  </div>
                ) : (
                  <EmptyState message="No latest mood log." />
                )}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-black text-slate-900">
                  Mood Breakdown
                </h2>

                <div className="mt-5 space-y-3">
                  {(summary?.mood_breakdown || []).length === 0 ? (
                    <EmptyState message="No mood breakdown available." />
                  ) : (
                    summary?.mood_breakdown?.map((item) => (
                      <BreakdownRow
                        key={item.mood}
                        label={`${moodIcon(item.mood || "")} ${formatLabel(
                          item.mood || "Unknown"
                        )}`}
                        total={item.total}
                      />
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-black text-slate-900">
                  Sleep Quality
                </h2>

                <div className="mt-5 space-y-3">
                  {(summary?.sleep_quality_breakdown || []).length === 0 ? (
                    <EmptyState message="No sleep quality data available." />
                  ) : (
                    summary?.sleep_quality_breakdown?.map((item) => (
                      <BreakdownRow
                        key={item.sleep_quality}
                        label={formatLabel(item.sleep_quality || "Unknown")}
                        total={item.total}
                      />
                    ))
                  )}
                </div>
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

function LevelBox({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-4 text-center">
      <p className="text-xs font-bold text-slate-400">
        {icon} {title}
      </p>

      <p className="mt-1 text-xl font-black text-slate-900">{value}/10</p>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${
            value >= 7
              ? "bg-red-500"
              : value >= 4
              ? "bg-amber-500"
              : "bg-emerald-500"
          }`}
          style={{ width: `${Math.min(value * 10, 100)}%` }}
        />
      </div>
    </div>
  );
}

function BreakdownRow({ label, total }: { label: string; total: number }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black text-cyan-700">
        {total}
      </span>
    </div>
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
  if (!value) return "N/A";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value?: string) {
  if (!value) return "N/A";

  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function moodIcon(mood: string) {
  const icons: Record<string, string> = {
    happy: "😊",
    sad: "😔",
    stressed: "😟",
    anxious: "😰",
    angry: "😡",
    hopeful: "🌤️",
    tired: "😴",
    calm: "😌",
    lonely: "🕊️",
    motivated: "💪",
  };

  return icons[mood] || "📝";
}