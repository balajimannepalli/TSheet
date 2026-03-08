/**
 * Dashboard page.
 * Uses dynamic import with ssr:false to prevent Firebase SSR during build.
 */

"use client";

import dynamic from "next/dynamic";

const DashboardClient = dynamic(() => import("./DashboardClient"), {
    ssr: false,
    loading: () => (
        <div className="min-h-screen flex items-center justify-center bg-gray-950">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-gray-400 text-sm">Loading Dashboard...</p>
            </div>
        </div>
    ),
});

export default function DashboardPage() {
    return <DashboardClient />;
}
