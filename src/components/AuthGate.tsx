/**
 * AuthGate component.
 * Wraps app content — shows sign-in / name prompt when unauthenticated.
 *
 * Uses a context to provide identity to child components.
 */

"use client";

import React, { createContext, useContext, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { UserIdentity } from "@/types";

// ── Context ───────────────────────────────────────────────────

interface AuthContextValue {
    identity: UserIdentity;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useIdentity(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useIdentity must be used inside AuthGate");
    return ctx;
}

// ── Component ─────────────────────────────────────────────────

export default function AuthGate({ children }: { children: React.ReactNode }) {
    const { identity, loading, signInWithGoogle, signOut, setAnonymousName } =
        useAuth();
    const [nameInput, setNameInput] = useState("");
    const [showNameInput, setShowNameInput] = useState(false);

    // Loading spinner
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-[#1a73e8] border-t-transparent rounded-full animate-spin" />
                    <p className="text-gray-600 text-sm">Loading TSheet...</p>
                </div>
            </div>
        );
    }

    // Not authenticated — show sign-in screen
    if (!identity) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa] relative overflow-hidden">
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#e8f0fe] via-[#f8f9fa] to-[#e6f4ea] opacity-70" />
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#c2e7ff] rounded-full blur-3xl opacity-50" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#c4eed0] rounded-full blur-3xl opacity-50" />

                <div className="relative z-10 bg-white/90 backdrop-blur-xl border border-gray-200 rounded-2xl p-8 w-full max-w-md shadow-xl">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0f9d58] mb-4 shadow-sm">
                            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18M9 4v16M15 4v16" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-regular text-gray-900 tracking-tight font-google-sans">TSheet</h1>
                        <p className="text-gray-600 mt-2 text-sm">Real-time Collaborative Spreadsheet</p>
                    </div>

                    {showNameInput ? (
                        /* Anonymous name input */
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="display-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Display Name
                                </label>
                                <input
                                    id="display-name"
                                    type="text"
                                    value={nameInput}
                                    onChange={(e) => setNameInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && nameInput.trim()) {
                                            setAnonymousName(nameInput.trim());
                                        }
                                    }}
                                    placeholder="Enter your name..."
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#1a73e8]/50 focus:border-[#1a73e8] transition-all"
                                    autoFocus
                                />
                            </div>
                            <button
                                onClick={() => {
                                    if (nameInput.trim()) setAnonymousName(nameInput.trim());
                                }}
                                disabled={!nameInput.trim()}
                                className="w-full py-3 bg-[#1a73e8] hover:bg-[#1557b0] disabled:bg-gray-300 disabled:text-gray-500 text-white font-medium rounded-xl transition-colors"
                            >
                                Continue
                            </button>
                            <button
                                onClick={() => setShowNameInput(false)}
                                className="w-full py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                ← Back
                            </button>
                        </div>
                    ) : (
                        /* Sign-in options */
                        <div className="space-y-3">
                            <button
                                onClick={signInWithGoogle}
                                className="w-full flex items-center justify-center gap-3 py-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-xl transition-colors"
                            >
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                                        fill="#4285F4"
                                    />
                                    <path
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        fill="#34A853"
                                    />
                                    <path
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                        fill="#FBBC05"
                                    />
                                    <path
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                        fill="#EA4335"
                                    />
                                </svg>
                                Sign in with Google
                            </button>

                            <div className="flex items-center gap-3 my-4">
                                <div className="flex-1 h-px bg-gray-300" />
                                <span className="text-gray-500 text-xs uppercase tracking-wider">or</span>
                                <div className="flex-1 h-px bg-gray-300" />
                            </div>

                            <button
                                onClick={() => setShowNameInput(true)}
                                className="w-full py-3 bg-[#f8f9fa] hover:bg-gray-100 text-gray-700 font-medium rounded-xl border border-gray-300 transition-colors"
                            >
                                Continue with Display Name
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Authenticated — render children with context
    return (
        <AuthContext.Provider value={{ identity, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}
