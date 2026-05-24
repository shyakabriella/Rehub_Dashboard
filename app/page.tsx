"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type LoginResponse = {
  success?: boolean;
  message?: string;
  data?: {
    token?: string;
    user?: {
      id: number;
      name: string;
      email: string;
      role?: string;
      status?: string;
      display_name?: string;
      is_anonymous?: boolean;
      anonymous_name?: string | null;
    };
  };
};

export default function HomePage() {
  const router = useRouter();

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");

    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (!password.trim()) {
      setErrorMessage("Please enter your password.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const result: LoginResponse = await response.json();

      if (!response.ok || result.success === false) {
        setErrorMessage(
          result.message || "Login failed. Please check your email and password."
        );
        return;
      }

      const token = result.data?.token;
      const user = result.data?.user;

      if (!token || !user) {
        setErrorMessage("Login succeeded but token or user data was missing.");
        return;
      }

      localStorage.setItem("rhb_token", token);
      localStorage.setItem("rhb_user", JSON.stringify(user));

      router.push("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage(
        "Cannot connect to the server. Make sure Laravel is running."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        <section className="relative flex items-center justify-center overflow-hidden bg-slate-900 px-6 py-12 text-white sm:px-10 lg:px-16">
          <img
            src="https://images.unsplash.com/photo-1516302752625-fcc3c50ae61f?auto=format&fit=crop&w=1200&q=80"
            alt="Support and recovery"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />

          <div className="absolute inset-0 bg-slate-950/65" />

          <div className="relative z-10 mx-auto max-w-xl">
            <div className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-200">
              RHB • Recovery Help Base
            </div>

            <h1 className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              AI-Assisted Alcohol–Drug Addiction Rehab Support Platform
            </h1>

            <p className="mt-5 text-base leading-7 text-slate-200 sm:text-lg">
              A safe digital space that supports youth and adults in recovery
              through AI guidance, community support, awareness content, and
              progress tracking.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <InfoCard
                title="AI Recovery Guidance"
                text="Personalized coping tips, encouragement, and recovery recommendations based on user needs."
              />

              <InfoCard
                title="Community Support"
                text="Anonymous peer interaction, emotional support, and shared encouragement in recovery."
              />

              <InfoCard
                title="Awareness Campaigns"
                text="Educational content, alerts, and campaigns promoting healthy, addiction-free living."
              />

              <InfoCard
                title="Progress Tracking"
                text="Mood logs, milestones, triggers, and habits monitoring to help users stay on track."
              />
            </div>

            <div className="mt-8 rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-4">
              <p className="text-sm leading-6 text-cyan-100">
                <span className="font-bold">Goal:</span> To empower recovery,
                improve well-being, and provide secure, private, and supportive
                digital rehabilitation tools.
              </p>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center bg-white px-6 py-12 sm:px-10 lg:px-16">
          <div className="w-full max-w-md">
            <div className="mb-8 text-center lg:text-left">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Welcome Back
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Sign in to continue your recovery journey with RHB.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-200"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-200"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input type="checkbox" className="h-4 w-4 rounded" />
                  Remember me
                </label>

                <Link
                  href="#"
                  className="text-sm font-semibold text-cyan-700 hover:text-cyan-800"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-2xl bg-cyan-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:bg-cyan-300"
              >
                {isLoading ? "Logging in..." : "Login"}
              </button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-sm text-slate-400">OR</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Continue as Guest
            </button>

            <p className="mt-6 text-center text-sm text-slate-600 lg:text-left">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-cyan-700 hover:text-cyan-800"
              >
                Create account
              </Link>
            </p>

            <div className="mt-8 rounded-2xl bg-slate-50 p-4">
              <h3 className="text-sm font-bold text-slate-800">
                Privacy First
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                RHB is designed to protect user privacy with secure data
                handling, safe authentication, and anonymous support features.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function InfoCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
      <h3 className="text-lg font-bold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-200">{text}</p>
    </div>
  );
}