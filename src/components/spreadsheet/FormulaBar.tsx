/**
 * Formula bar component.
 * Shows the current cell ID and raw value. Allows editing formulas.
 */

"use client";

import React, { useState, useEffect, useRef } from "react";

interface FormulaBarProps {
    cellId: string | null;
    rawValue: string;
    onSubmit: (value: string) => void;
}

export default function FormulaBar({ cellId, rawValue, onSubmit }: FormulaBarProps) {
    const [value, setValue] = useState(rawValue);
    const inputRef = useRef<HTMLInputElement>(null);

    // Sync when selected cell changes
    useEffect(() => {
        setValue(rawValue);
    }, [rawValue, cellId]);

    const handleSubmit = () => {
        if (value !== rawValue) {
            onSubmit(value);
        }
    };

    return (
        <div className="flex items-center h-10 bg-white border-b border-gray-300 px-2">
            {/* Cell reference badge */}
            <div className="w-16 flex-shrink-0 flex items-center justify-center">
                <span className="text-xs font-medium text-gray-600 px-2 py-0.5 rounded outline-none border border-transparent focus-within:border-blue-500">
                    {cellId ?? "—"}
                </span>
            </div>

            {/* Divider */}
            <div className="w-px h-6 bg-gray-300 mx-2" />

            {/* Function icon */}
            <div className="flex-shrink-0 pr-2 pl-1">
                <span className="text-gray-400 text-lg italic font-serif">fx</span>
            </div>

            {/* Input */}
            <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onBlur={handleSubmit}
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        e.preventDefault();
                        handleSubmit();
                        inputRef.current?.blur();
                    } else if (e.key === "Escape") {
                        setValue(rawValue);
                    }
                }}
                disabled={!cellId}
                className="flex-1 h-full px-2 bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none font-sans disabled:opacity-50"
                placeholder={cellId ? "Enter a value or formula..." : "Select a cell"}
            />
        </div>
    );
}
