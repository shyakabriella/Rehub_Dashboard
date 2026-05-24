"use client";

import { useEffect, useMemo, useState } from "react";

type ApiStatus = "idle" | "loading" | "success" | "error";

type MetricCard = {
  title: string;
  value: string | number;
  icon: string;
  note: string;
  tone: "cyan" | "emerald" | "amber" | "rose" | "violet" | "slate";
};

type ReportedContent = {
  id: number;
  reason?: string;
  details?: string | null;
  status?: string;
  created_at?: string;
  reporter?: {
    id: number;
    name?: string;
    email?: string;
  };
  post?: {
    id: number;
    title?: string | null;
    body?: string;
    status?: string;
  };
  comment?: {
    id: number;
    body?: string;
    status?: string;
  };
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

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

async function apiRequest(path: string) {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const json = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(json?.message || json?.error || "Request failed.");
  }

  return json?.data ?? json;
}

function getPaginatedItems<T>(payload: any): T[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

function numberValue(value: any) {
  const numeric = Number(value ?? 0);

  if (Number.isNaN(numeric)) return 0;

  return numeric;
}

function formatNumber(value: any) {
  return numberValue(value).toLocaleString();
}

function pretty(value?: string | null) {
  if (!value) return "N/A";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function shortDate(value?: string | null) {
  if (!value) return "N/A";

  try {
    return new Date(value).toLocaleDateString();
  } catch {
    return value;
  }
}

function buildQuery(params: Record<string, string>) {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      search.set(key, value);
    }
  });

  const query = search.toString();

  return query ? `?${query}` : "";
}

export default function AnalyticsPage() {
  const [status, setStatus] = useState<ApiStatus>("idle");
  const [error, setError] = useState("");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [moodSummary, setMoodSummary] = useState<any>(null);
  const [triggerSummary, setTriggerSummary] = useState<any>(null);
  const [sobrietySummary, setSobrietySummary] = useState<any>(null);
  const [goalSummary, setGoalSummary] = useState<any>(null);
  const [aiSummary, setAiSummary] = useState<any>(null);
  const [communitySummary, setCommunitySummary] = useState<any>(null);
  const [awarenessSummary, setAwarenessSummary] = useState<any>(null);
  const [notificationSummary, setNotificationSummary] = useState<any>(null);

  const [communityReports, setCommunityReports] = useState<ReportedContent[]>(
    []
  );

  async function loadAnalytics() {
    try {
      setStatus("loading");
      setError("");

      const token = getToken();

      if (!token) {
        setError("You are not logged in. Please login again.");
        setStatus("error");
        return;
      }

      const dateQuery = buildQuery({
        date_from: dateFrom,
        date_to: dateTo,
      });

      const results = await Promise.allSettled([
        apiRequest(`/mood-logs/summary${dateQuery}`),
        apiRequest(`/trigger-logs/summary${dateQuery}`),
        apiRequest("/sobriety-milestones/summary"),
        apiRequest("/recovery-goals/summary"),
        apiRequest("/ai-assistant/summary"),
        apiRequest("/community/summary"),
        apiRequest("/awareness/summary"),
        apiRequest("/notifications/summary"),
        apiRequest("/community/reports?status=pending"),
      ]);

      const [
        moodResult,
        triggerResult,
        sobrietyResult,
        goalResult,
        aiResult,
        communityResult,
        awarenessResult,
        notificationResult,
        reportsResult,
      ] = results;

      setMoodSummary(
        moodResult.status === "fulfilled" ? moodResult.value : null
      );

      setTriggerSummary(
        triggerResult.status === "fulfilled" ? triggerResult.value : null
      );

      setSobrietySummary(
        sobrietyResult.status === "fulfilled" ? sobrietyResult.value : null
      );

      setGoalSummary(goalResult.status === "fulfilled" ? goalResult.value : null);

      setAiSummary(aiResult.status === "fulfilled" ? aiResult.value : null);

      setCommunitySummary(
        communityResult.status === "fulfilled" ? communityResult.value : null
      );

      setAwarenessSummary(
        awarenessResult.status === "fulfilled" ? awarenessResult.value : null
      );

      setNotificationSummary(
        notificationResult.status === "fulfilled"
          ? notificationResult.value
          : null
      );

      setCommunityReports(
        reportsResult.status === "fulfilled"
          ? getPaginatedItems<ReportedContent>(reportsResult.value)
          : []
      );

      setStatus("success");
    } catch (err: any) {
      setStatus("error");
      setError(err?.message || "Failed to load analytics.");
    }
  }

  useEffect(() => {
    loadAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const metrics: MetricCard[] = useMemo(() => {
    return [
      {
        title: "Mood Logs",
        value: formatNumber(moodSummary?.total_logs ?? moodSummary?.total ?? 0),
        icon: "📝",
        note: "Total mood records submitted",
        tone: "cyan",
      },
      {
        title: "Trigger Logs",
        value: formatNumber(
          triggerSummary?.total_logs ?? triggerSummary?.total ?? 0
        ),
        icon: "⚡",
        note: "Recorded relapse or craving triggers",
        tone: "amber",
      },
      {
        title: "Sober Days",
        value: formatNumber(sobrietySummary?.current_sober_days ?? 0),
        icon: "🏆",
        note: "Current sober days from milestone summary",
        tone: "emerald",
      },
      {
        title: "Recovery Goals",
        value: formatNumber(
          goalSummary?.total_goals ?? goalSummary?.total ?? 0
        ),
        icon: "🎯",
        note: "Total recovery goals created",
        tone: "violet",
      },
      {
        title: "AI Sessions",
        value: formatNumber(aiSummary?.total_sessions ?? 0),
        icon: "🤖",
        note: "AI recovery guidance sessions",
        tone: "cyan",
      },
      {
        title: "High Risk AI Cases",
        value: formatNumber(aiSummary?.high_risk_sessions ?? 0),
        icon: "🚨",
        note: "High-risk or crisis AI sessions",
        tone: "rose",
      },
      {
        title: "Community Posts",
        value: formatNumber(communitySummary?.total_published_posts ?? 0),
        icon: "👥",
        note: "Published community support posts",
        tone: "emerald",
      },
      {
        title: "Pending Reports",
        value: formatNumber(
          communitySummary?.pending_reports ?? communityReports.length ?? 0
        ),
        icon: "🚩",
        note: "Community reports needing admin review",
        tone: "rose",
      },
    ];
  }, [
    moodSummary,
    triggerSummary,
    sobrietySummary,
    goalSummary,
    aiSummary,
    communitySummary,
    communityReports.length,
  ]);

  const engagementRows = useMemo(() => {
    return [
      {
        module: "Mood Tracking",
        primary: `${formatNumber(
          moodSummary?.total_logs ?? moodSummary?.total ?? 0
        )} logs`,
        secondary: `Average stress: ${
          moodSummary?.average_stress_level ??
          moodSummary?.avg_stress_level ??
          "N/A"
        }`,
        status: "Monitoring",
      },
      {
        module: "Trigger Tracking",
        primary: `${formatNumber(
          triggerSummary?.total_logs ?? triggerSummary?.total ?? 0
        )} triggers`,
        secondary: `Common trigger: ${
          pretty(
            triggerSummary?.most_common_trigger ??
              triggerSummary?.top_trigger ??
              null
          )
        }`,
        status: "Monitoring",
      },
      {
        module: "Sobriety Milestones",
        primary: `${formatNumber(
          sobrietySummary?.achieved_milestones ?? 0
        )} achieved`,
        secondary: `${formatNumber(
          sobrietySummary?.in_progress_milestones ?? 0
        )} in progress`,
        status: "Progress",
      },
      {
        module: "Recovery Goals",
        primary: `${formatNumber(
          goalSummary?.completed_goals ?? 0
        )} completed`,
        secondary: `${formatNumber(
          goalSummary?.active_goals ?? goalSummary?.in_progress_goals ?? 0
        )} active`,
        status: "Progress",
      },
      {
        module: "AI Guidance",
        primary: `${formatNumber(aiSummary?.active_sessions ?? 0)} active`,
        secondary: `${formatNumber(aiSummary?.total_messages ?? 0)} messages`,
        status: "Support",
      },
      {
        module: "Community",
        primary: `${formatNumber(
          communitySummary?.total_active_groups ?? 0
        )} groups`,
        secondary: `${formatNumber(
          communitySummary?.total_published_posts ?? 0
        )} posts`,
        status: "Support",
      },
      {
        module: "Awareness",
        primary: `${formatNumber(
          awarenessSummary?.total_campaigns ??
            awarenessSummary?.published_campaigns ??
            0
        )} campaigns`,
        secondary: `${formatNumber(
          awarenessSummary?.total_resources ??
            awarenessSummary?.published_resources ??
            0
        )} resources`,
        status: "Education",
      },
      {
        module: "Notifications",
        primary: `${formatNumber(
          notificationSummary?.total_notifications ?? 0
        )} notifications`,
        secondary: `${formatNumber(
          notificationSummary?.unread_notifications ?? 0
        )} unread`,
        status: "System",
      },
    ];
  }, [
    moodSummary,
    triggerSummary,
    sobrietySummary,
    goalSummary,
    aiSummary,
    communitySummary,
    awarenessSummary,
    notificationSummary,
  ]);

  function exportCsv() {
    const rows = [
      ["Module", "Primary", "Secondary", "Status"],
      ...engagementRows.map((row) => [
        row.module,
        row.primary,
        row.secondary,
        row.status,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "rhb-reporting-analytics.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  function printReport() {
    window.print();
  }

  const toneClass: Record<MetricCard["tone"], string> = {
    cyan: "bg-cyan-50 text-cyan-700 border-cyan-100",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
    rose: "bg-rose-50 text-rose-700 border-rose-100",
    violet: "bg-violet-50 text-violet-700 border-violet-100",
    slate: "bg-slate-50 text-slate-700 border-slate-100",
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6 print:bg-white">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm print:shadow-none">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-cyan-700">
                Reporting & Analytics
              </p>

              <h1 className="mt-3 text-3xl font-extrabold text-slate-950">
                System Reports and Recovery Insights
              </h1>

              <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">
                This page helps admins review platform reports, recovery
                progress, AI guidance activity, community reports, awareness
                engagement, and notification performance.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 print:hidden">
              <button
                type="button"
                onClick={loadAnalytics}
                disabled={status === "loading"}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {status === "loading" ? "Loading..." : "Refresh"}
              </button>

              <button
                type="button"
                onClick={exportCsv}
                className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800"
              >
                Export CSV
              </button>

              <button
                type="button"
                onClick={printReport}
                className="rounded-2xl bg-cyan-600 px-5 py-3 text-sm font-bold text-white hover:bg-cyan-700"
              >
                Print Report
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-sm print:hidden">
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div>
              <label className="text-sm font-bold text-slate-700">
                Date From
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-cyan-600"
              />
            </div>

            <div>
              <label className="text-sm font-bold text-slate-700">
                Date To
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-cyan-600"
              />
            </div>

            <button
              type="button"
              onClick={loadAnalytics}
              className="rounded-2xl bg-cyan-600 px-5 py-3 text-sm font-bold text-white hover:bg-cyan-700"
            >
              Generate Report
            </button>
          </div>
        </section>

        {error ? (
          <section className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {error}
          </section>
        ) : null}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <div
              key={metric.title}
              className="rounded-3xl bg-white p-5 shadow-sm print:border print:border-slate-100 print:shadow-none"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-500">
                  {metric.title}
                </p>

                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl border text-lg ${toneClass[metric.tone]}`}
                >
                  {metric.icon}
                </span>
              </div>

              <p className="mt-4 text-3xl font-extrabold text-slate-950">
                {metric.value}
              </p>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                {metric.note}
              </p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm print:shadow-none">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950">
                  Module Performance Report
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Summary across recovery, AI, community, awareness, and system
                  modules.
                </p>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Module</th>
                    <th className="px-4 py-3">Primary Metric</th>
                    <th className="px-4 py-3">Secondary Metric</th>
                    <th className="px-4 py-3">Category</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {engagementRows.map((row) => (
                    <tr key={row.module}>
                      <td className="px-4 py-4 font-extrabold text-slate-900">
                        {row.module}
                      </td>

                      <td className="px-4 py-4 text-slate-700">
                        {row.primary}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {row.secondary}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-cyan-700">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm print:shadow-none">
            <h2 className="text-xl font-extrabold text-slate-950">
              Risk & Attention Center
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Items that may need admin review.
            </p>

            <div className="mt-5 space-y-3">
              <RiskCard
                title="High Risk AI Sessions"
                value={formatNumber(aiSummary?.high_risk_sessions ?? 0)}
                note="AI sessions marked as high-risk or crisis."
                tone="rose"
              />

              <RiskCard
                title="Pending Community Reports"
                value={formatNumber(
                  communitySummary?.pending_reports ?? communityReports.length
                )}
                note="Community content reports waiting for review."
                tone="amber"
              />

              <RiskCard
                title="Unread Notifications"
                value={formatNumber(
                  notificationSummary?.unread_notifications ?? 0
                )}
                note="Notifications not yet opened by users."
                tone="cyan"
              />

              <RiskCard
                title="Reset Milestones"
                value={formatNumber(sobrietySummary?.reset_count ?? 0)}
                note="Recovery milestone resets that may need follow-up."
                tone="slate"
              />
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm print:shadow-none">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950">
                Pending Community Reports
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Reported posts or comments from the peer support community.
              </p>
            </div>

            <span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700">
              {communityReports.length} pending
            </span>
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Content</th>
                  <th className="px-4 py-3">Reporter</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {communityReports.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      No pending reports found.
                    </td>
                  </tr>
                ) : (
                  communityReports.map((report) => (
                    <tr key={report.id}>
                      <td className="px-4 py-4 font-bold text-slate-900">
                        {pretty(report.reason)}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        <p className="line-clamp-2">
                          {report.post?.title ||
                            report.post?.body ||
                            report.comment?.body ||
                            report.details ||
                            "Reported content"}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {report.reporter?.name ||
                          report.reporter?.email ||
                          "Anonymous / Unknown"}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {shortDate(report.created_at)}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                          {pretty(report.status || "pending")}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

function RiskCard({
  title,
  value,
  note,
  tone,
}: {
  title: string;
  value: string;
  note: string;
  tone: "rose" | "amber" | "cyan" | "slate";
}) {
  const classes = {
    rose: "bg-rose-50 text-rose-700 border-rose-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
    cyan: "bg-cyan-50 text-cyan-700 border-cyan-100",
    slate: "bg-slate-50 text-slate-700 border-slate-100",
  };

  return (
    <div className={`rounded-2xl border p-4 ${classes[tone]}`}>
      <p className="text-sm font-extrabold">{title}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
      <p className="mt-1 text-xs leading-5 opacity-80">{note}</p>
    </div>
  );
}