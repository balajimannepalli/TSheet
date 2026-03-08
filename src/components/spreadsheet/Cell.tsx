/**
 * Individual spreadsheet cell component.
 * Renders computed value or edit input based on editing state.
 */

"use client";

import React, { useRef, useEffect, memo } from "react";
import type { CellDataLocal, CellFormat } from "@/types";

interface CellProps {
    cellId: string;
    data: CellDataLocal | undefined;
    isSelected: boolean;
    isEditing: boolean;
    editValue: string;
    width: number;
    onSelect: () => void;
    onStartEdit: (initialValue?: string) => void;
    onEditChange: (value: string) => void;
    onCommit: () => void;
    onCancel: () => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
}

const Cell = memo(function Cell({
    cellId,
    data,
    isSelected,
    isEditing,
    editValue,
    width,
    onSelect,
    onStartEdit,
    onEditChange,
    onCommit,
    onCancel,
    onKeyDown,
}: CellProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    // Auto-focus input when entering edit mode
    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    const format: CellFormat = data?.format ?? {};
    const displayValue = data?.computed ?? "";

    const cellStyle: React.CSSProperties = {
        width,
        minWidth: width,
        maxWidth: width,
        fontWeight: format.bold ? 700 : 400,
        fontStyle: format.italic ? "italic" : "normal",
        color: format.color ?? undefined,
    };

    return (
        <div
            data-cell-id={cellId}
            className={`
        relative h-8 border-r border-b border-[#e0e0e0] flex items-center
        ${isSelected ? "ring-2 ring-[#1a73e8] ring-inset z-10 bg-[#e8f0fe]/30" : "bg-white"}
        ${!isEditing ? "cursor-cell" : ""}
      `}
            style={cellStyle}
            onClick={onSelect}
            onDoubleClick={() => onStartEdit(data?.raw ?? "")}
        >
            {isEditing ? (
                <input
                    ref={inputRef}
                    type="text"
                    value={editValue}
                    onChange={(e) => onEditChange(e.target.value)}
                    onBlur={onCommit}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            onCommit();
                        } else if (e.key === "Escape") {
                            e.preventDefault();
                            onCancel();
                        } else if (e.key === "Tab") {
                            e.preventDefault();
                            onCommit();
                            onKeyDown(e);
                        }
                    }}
                    className="w-full h-full px-2 bg-white text-gray-900 text-sm outline-none border-none shadow-[inset_0_0_0_2px_#1a73e8]"
                    style={{
                        fontWeight: format.bold ? 700 : 400,
                        fontStyle: format.italic ? "italic" : "normal",
                    }}
                />
            ) : (
                <span
                    className="px-2 text-sm text-gray-900 truncate w-full select-none"
                    title={displayValue}
                >
                    {displayValue}
                </span>
            )}
        </div>
    );
});

export default Cell;
