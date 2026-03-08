/**
 * Dashboard client component.
 * Rendered client-only via dynamic import from page.tsx.
 */

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AuthGate, { useIdentity } from "@/components/AuthGate";
import Header from "@/components/Header";
import { useDocuments } from "@/hooks/useDocuments";

function DashboardContent() {
    const router = useRouter();
    const { identity } = useIdentity();
    const { documents, loading, createNewDocument } = useDocuments();
    const [isCreating, setIsCreating] = useState(false);
    const [newTitle, setNewTitle] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);

    const handleCreate = async () => {
        if (!newTitle.trim() || isCreating) return;
        setIsCreating(true);
        try {
            const docId = await createNewDocument(
                newTitle.trim(),
                identity.uid,
                identity.displayName
            );
            setShowCreateModal(false);
            setNewTitle("");
            router.push(`/doc/${docId}`);
        } catch (error: unknown) {
            console.error("Failed to create document:", error);
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
            <Header />

            <main className="flex-1 overflow-auto">
                <div className="max-w-5xl mx-auto px-4 py-8">
                    {/* Hero section */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-regular text-gray-900 mb-2 font-google-sans">Your Spreadsheets</h1>
                        <p className="text-gray-600">
                            Create and collaborate on spreadsheets in real time.
                        </p>
                    </div>

                    {/* Create button */}
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="mb-8 group relative overflow-hidden rounded-xl border border-gray-200 bg-white hover:border-[#1a73e8] hover:shadow-md w-full max-w-xs h-40 flex flex-col items-center justify-center gap-3 transition-all duration-300"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-14 h-14 rounded-full bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
                            <svg className="w-7 h-7 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                        </div>
                        <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700 transition-colors">
                            Blank Spreadsheet
                        </span>
                    </button>

                    {/* Documents grid */}
                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="h-32 rounded-xl bg-white border border-gray-200 animate-shimmer"
                                />
                            ))}
                        </div>
                    ) : documents.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="w-24 h-24 mx-auto mb-4 rounded-2xl bg-white flex items-center justify-center border border-gray-200">
                                <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-800 mb-1">No spreadsheets yet</h3>
                            <p className="text-sm text-gray-500">Create your first spreadsheet to get started.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {documents.map((doc) => (
                                <button
                                    key={doc.id}
                                    onClick={() => router.push(`/doc/${doc.id}`)}
                                    className="group text-left p-5 rounded-xl bg-white border border-gray-200 hover:border-[#1a73e8] hover:shadow-md transition-all duration-200 animate-slide-up"
                                >
                                    {/* Spreadsheet icon */}
                                    <div className="w-10 h-10 rounded-lg bg-[#0f9d58]/10 flex items-center justify-center mb-3">
                                        <svg className="w-5 h-5 text-[#0f9d58]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18M9 4v16M15 4v16" />
                                        </svg>
                                    </div>

                                    <h3 className="text-base font-semibold text-gray-900 truncate">
                                        {doc.title}
                                    </h3>

                                    <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                                        <span>{doc.authorName}</span>
                                        <span>·</span>
                                        <span>
                                            {doc.updatedAt
                                                ? new Date(doc.updatedAt.toMillis()).toLocaleDateString("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                    year: "numeric",
                                                })
                                                : "Just now"}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-slide-up">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">New Spreadsheet</h2>

                        <input
                            type="text"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleCreate();
                                if (e.key === "Escape") setShowCreateModal(false);
                            }}
                            placeholder="Untitled Spreadsheet"
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#1a73e8]/50 focus:border-[#1a73e8] transition-all"
                            autoFocus
                        />

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => {
                                    setShowCreateModal(false);
                                    setNewTitle("");
                                }}
                                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreate}
                                disabled={!newTitle.trim() || isCreating}
                                className="px-5 py-2 bg-[#1a73e8] hover:bg-[#1557b0] disabled:bg-gray-300 disabled:text-gray-500 text-white text-sm font-medium rounded-md transition-colors"
                            >
                                {isCreating ? "Creating..." : "Create"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function DashboardClient() {
    return (
        <AuthGate>
            <DashboardContent />
        </AuthGate>
    );
}
