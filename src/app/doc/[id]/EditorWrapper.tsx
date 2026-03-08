"use client";

import dynamic from "next/dynamic";

const EditorClient = dynamic(() => import("./EditorClient"), {
    ssr: false,
    loading: () => (
        <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa]">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-4 border-[#1a73e8] border-t-transparent rounded-full animate-spin" />
                <p className="text-gray-600 text-sm">Loading Editor...</p>
            </div>
        </div>
    ),
});

export default function EditorWrapper() {
    return <EditorClient />;
}
