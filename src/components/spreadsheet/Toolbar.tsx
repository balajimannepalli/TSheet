/**
 * Toolbar component for spreadsheet operations.
 * Bold, italic, color, CSV export.
 */

"use client";

import React, { useState, useRef, useEffect } from "react";

interface ToolbarProps {
    onBold: () => void;
    onItalic: () => void;
    onColor: (color: string) => void;
    onExportCSV: () => void;
    isBold: boolean;
    isItalic: boolean;
    currentColor: string | undefined;
}

const PALETTE_COLORS = [
    "#FFFFFF", "#EF4444", "#F97316", "#EAB308",
    "#22C55E", "#3B82F6", "#6366F1", "#A855F7",
    "#EC4899", "#14B8A6", "#64748B", "#040404",
];

export default function Toolbar({
    onBold,
    onItalic,
    onColor,
    onExportCSV,
    isBold,
    isItalic,
    currentColor,
}: ToolbarProps) {
    const [showColorPicker, setShowColorPicker] = useState(false);
    const colorRef = useRef<HTMLDivElement>(null);

    // Close color picker on outside click
    useEffect(() => {
        if (!showColorPicker) return;
        const handleClick = (e: MouseEvent) => {
            if (colorRef.current && !colorRef.current.contains(e.target as Node)) {
                setShowColorPicker(false);
            }
        };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, [showColorPicker]);

    return (
        <div className="flex items-center gap-1 h-9 bg-[#edf2fa] border-b border-gray-300 px-3 rounded-full mx-2 mt-1 mb-1">
            {/* Bold */}
            <button
                onClick={onBold}
                className={`w-7 h-7 flex items-center justify-center rounded-sm text-sm font-bold transition-colors ${isBold
                    ? "bg-[#d3e3fd] text-[#041e49]"
                    : "text-gray-700 hover:bg-gray-200"
                    }`}
                title="Bold (Ctrl+B)"
            >
                B
            </button>

            {/* Italic */}
            <button
                onClick={onItalic}
                className={`w-7 h-7 flex items-center justify-center rounded-sm text-sm italic font-serif transition-colors ${isItalic
                    ? "bg-[#d3e3fd] text-[#041e49]"
                    : "text-gray-700 hover:bg-gray-200"
                    }`}
                title="Italic (Ctrl+I)"
            >
                I
            </button>

            {/* Color picker */}
            <div className="relative" ref={colorRef}>
                <button
                    onClick={() => setShowColorPicker(!showColorPicker)}
                    className="w-7 h-7 flex flex-col items-center justify-center rounded-sm text-gray-700 hover:bg-gray-200 transition-colors"
                    title="Text color"
                >
                    <span className="text-sm font-bold leading-none">A</span>
                    <div
                        className="w-4 h-1 rounded-full mt-0.5"
                        style={{ backgroundColor: currentColor ?? "#040404" }}
                    />
                </button>

                {showColorPicker && (
                    <div className="absolute top-full left-0 mt-1 p-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 grid grid-cols-4 gap-1">
                        {PALETTE_COLORS.map((color) => (
                            <button
                                key={color}
                                onClick={() => {
                                    onColor(color);
                                    setShowColorPicker(false);
                                }}
                                className={`w-6 h-6 rounded-full transition-transform hover:scale-110 ${currentColor === color ? "ring-2 ring-blue-500 ring-offset-1" : "ring-1 ring-gray-200"
                                    }`}
                                style={{ backgroundColor: color }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Divider */}
            <div className="w-px h-5 bg-gray-300 mx-1" />

            {/* CSV Export */}
            <button
                onClick={onExportCSV}
                className="flex items-center gap-1.5 px-2.5 h-7 rounded-sm text-xs font-medium text-gray-700 hover:bg-gray-200 transition-colors"
                title="Export to CSV"
            >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                CSV
            </button>
        </div>
    );
}
