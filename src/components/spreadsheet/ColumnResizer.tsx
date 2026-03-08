/**
 * Column resizer component.
 * Draggable handle at the right edge of column headers.
 */

"use client";

import React, { useCallback, useRef } from "react";

interface ColumnResizerProps {
    colIndex: number;
    currentWidth: number;
    onResize: (colIndex: number, newWidth: number) => void;
}

export default function ColumnResizer({
    colIndex,
    currentWidth,
    onResize,
}: ColumnResizerProps) {
    const startX = useRef(0);
    const startWidth = useRef(0);

    const handleMouseDown = useCallback(
        (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            startX.current = e.clientX;
            startWidth.current = currentWidth;

            const handleMouseMove = (moveEvent: MouseEvent) => {
                const delta = moveEvent.clientX - startX.current;
                onResize(colIndex, startWidth.current + delta);
            };

            const handleMouseUp = () => {
                document.removeEventListener("mousemove", handleMouseMove);
                document.removeEventListener("mouseup", handleMouseUp);
                document.body.style.cursor = "";
                document.body.style.userSelect = "";
            };

            document.addEventListener("mousemove", handleMouseMove);
            document.addEventListener("mouseup", handleMouseUp);
            document.body.style.cursor = "col-resize";
            document.body.style.userSelect = "none";
        },
        [colIndex, currentWidth, onResize]
    );

    return (
        <div
            className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-emerald-500/50 active:bg-emerald-500 z-20 group"
            onMouseDown={handleMouseDown}
        >
            <div className="absolute right-0 top-0 bottom-0 w-3 -translate-x-1" />
        </div>
    );
}
