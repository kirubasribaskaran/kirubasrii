
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerUser } from "@/lib/api";

export default function RegisterPage() {
    const router = useRouter();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await registerUser({ username, email, password });
            router.push("/login?registered=true");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Registration failed."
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
                    Create Account
                </h1>

                <p className="mb-8 text-sm text-white/50">
                    Register to access your showroom account.
                </p>

                <form onSubmit={handleRegister} className="space-y-5">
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
                            Email
                        </label>
                        <input
                            required
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-lg border border-white/15 bg-midnight px-4 py-3 text-white outline-none focus:border-acid"
                            placeholder="Enter email address"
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
                            placeholder="Create password"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-white/80">
                            Confirm Password
                        </label>
                        <input
                            required
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full rounded-lg border border-white/15 bg-midnight px-4 py-3 text-white outline-none focus:border-acid"
                            placeholder="Confirm password"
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
                        {loading ? "Creating Account..." : "Register"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-white/60">
                    Already have an account?{" "}
                    <Link href="/login" className="font-bold text-acid hover:underline">
                        Login
                    </Link>
                </p>
            </div>
        </section>
    );
}