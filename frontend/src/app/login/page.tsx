
"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { loginUser, getCurrentUser } from "@/lib/api";

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const tokens = await loginUser(username, password);

            // Verify the access token by fetching the current user.
            await getCurrentUser(tokens.access);

            localStorage.setItem("accessToken", tokens.access);
            localStorage.setItem("refreshToken", tokens.refresh);

            router.push("/");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Login failed. Check your details."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-midnight px-4 py-12">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-obsidian p-8 shadow-2xl">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-acid">
                    Fortuner Motors
                </p>

                <h1 className="mb-2 font-display text-3xl font-extrabold text-white">
                    Welcome Back
                </h1>

                <p className="mb-8 text-sm text-white/50">
                    Login to your showroom account.
                </p>

                {searchParams.get("registered") === "true" && (
                    <p className="mb-5 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">
                        Registration successful. Please log in.
                    </p>
                )}

                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm text-white/80">
                            Username
                        </label>
                        <input
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full rounded-lg border border-white/15 bg-midnight px-4 py-3 text-white outline-none focus:border-acid"
                            placeholder="Enter username"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-white/80">
                            Password
                        </label>
                        <input
                            required
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-lg border border-white/15 bg-midnight px-4 py-3 text-white outline-none focus:border-acid"
                            placeholder="Enter password"
                        />
                    </div>

                    {error && (
                        <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-acid py-3 font-bold uppercase tracking-wider text-midnight transition hover:opacity-90 disabled:opacity-50"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-white/60">
                    Don't have an account?{" "}
                    <Link href="/register" className="font-bold text-acid hover:underline">
                        Register
                    </Link>
                </p>
            </div>
        </section>
    );
}
export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-midnight text-white">
                    Loading login...
                </div>
            }
        >
            <LoginForm />
        </Suspense>
    );
}