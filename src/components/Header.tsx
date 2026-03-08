/**
 * App header component.
 * Shows logo, user info, and sign-out button.
 */

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useIdentity } from "@/components/AuthGate";
import { getInitials } from "@/utils/colors";

interface HeaderProps {
    title?: string;
    showBack?: boolean;
    children?: React.ReactNode;
}

export default function Header({ title, showBack, children }: HeaderProps) {
    const { identity, signOut } = useIdentity();
    const [copied, setCopied] = useState(false);

    const showCopied = () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const fallbackCopy = (text: string) => {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand("copy");
            showCopied();
        } catch (err) {
            console.error("Fallback: Oops, unable to copy", err);
        }
        document.body.removeChild(textArea);
    };

    const handleShare = async () => {
        const url = window.location.href;
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(url);
                showCopied();
            } catch (err) {
                fallbackCopy(url);
            }
        } else {
            fallbackCopy(url);
        }
    };

    return (
        <header className="sticky top-0 z-50 bg-white border-b border-gray-300">
            <div className="flex items-center justify-between px-4 h-14">
                {/* Left section */}
                <div className="flex items-center gap-3">
                    {showBack && (
                        <Link
                            href="/dashboard"
                            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                        </Link>
                    )}

                    <Link href="/dashboard" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-sm bg-[#0f9d58] flex items-center justify-center shadow-sm">
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18M9 4v16M15 4v16" />
                            </svg>
                        </div>
                        {!showBack && (
                            <span className="text-lg font-medium text-gray-700 tracking-tight">TSheet</span>
                        )}
                    </Link>

                    {title && (
                        <span className="text-sm text-gray-600 font-medium truncate max-w-[200px]">
                            {title}
                        </span>
                    )}
                </div>

                {/* Center section */}
                {children && <div className="flex items-center gap-2">{children}</div>}

                {/* Right section */}
                <div className="flex items-center gap-3">
                    {showBack && (
                        <button
                            onClick={handleShare}
                            className="flex items-center gap-2 px-4 py-2 bg-[#c2e7ff] hover:bg-[#b3dcf4] text-[#001d35] rounded-full text-sm font-medium transition-colors w-[110px] justify-center"
                        >
                            {copied ? (
                                <>
                                    <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                    Share
                                </>
                            )}
                        </button>
                    )}

                    <div className="flex items-center gap-2">
                        <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                            style={{ backgroundColor: identity.color }}
                        >
                            {getInitials(identity.displayName)}
                        </div>
                        <span className="text-sm text-gray-700 hidden sm:block">
                            {identity.displayName}
                        </span>
                    </div>

                    <button
                        onClick={signOut}
                        className="px-3 py-1.5 text-xs text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        </header>
    );
}
