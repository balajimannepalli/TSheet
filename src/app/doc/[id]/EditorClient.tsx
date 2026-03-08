/**
 * Editor client component.
 * Rendered client-only via dynamic import from page.tsx.
 */

"use client";

import React from "react";
import { useParams } from "next/navigation";
import AuthGate from "@/components/AuthGate";
import Header from "@/components/Header";
import SpreadsheetGrid from "@/components/spreadsheet/SpreadsheetGrid";

function EditorContent() {
    const params = useParams();
    const docId = params.id as string;

    if (!docId) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa]">
                <p className="text-gray-600">Invalid document ID.</p>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-white">
            <Header showBack title="Spreadsheet" />
            <SpreadsheetGrid docId={docId} />
        </div>
    );
}

export default function EditorClient() {
    return (
        <AuthGate>
            <EditorContent />
        </AuthGate>
    );
}
