/**
 * Spreadsheet state management hook.
 * Manages selection, editing, keyboard navigation,
 * column widths, and column reordering.
 */

"use client";

import { useState, useCallback, useRef } from "react";
import type { CellPosition, ColumnConfig } from "@/types";

const DEFAULT_COL_WIDTH = 120;
const DEFAULT_ROW_COUNT = 100;
const DEFAULT_COL_COUNT = 26;

export function useSpreadsheet() {
    const [selectedCell, setSelectedCell] = useState<CellPosition | null>(null);
    const [editingCell, setEditingCell] = useState<CellPosition | null>(null);
    const [editValue, setEditValue] = useState("");
    const [rowCount] = useState(DEFAULT_ROW_COUNT);
    const [colCount] = useState(DEFAULT_COL_COUNT);
    const [columns, setColumns] = useState<ColumnConfig[]>(() =>
        Array.from({ length: DEFAULT_COL_COUNT }, (_, i) => ({
            index: i,
            width: DEFAULT_COL_WIDTH,
        }))
    );

    const gridRef = useRef<HTMLDivElement>(null);

    // ── Selection ─────────────────────────────────────────────

    const selectCell = useCallback((pos: CellPosition) => {
        setSelectedCell(pos);
        setEditingCell(null);
    }, []);

    const startEditing = useCallback(
        (pos: CellPosition, initialValue?: string) => {
            setSelectedCell(pos);
            setEditingCell(pos);
            setEditValue(initialValue ?? "");
        },
        []
    );

    const stopEditing = useCallback(() => {
        setEditingCell(null);
        setEditValue("");
    }, []);

    // ── Keyboard Navigation ───────────────────────────────────

    const moveSelection = useCallback(
        (direction: "up" | "down" | "left" | "right") => {
            setSelectedCell((prev) => {
                if (!prev) return { row: 0, col: 0 };
                const { row, col } = prev;
                switch (direction) {
                    case "up":
                        return { row: Math.max(0, row - 1), col };
                    case "down":
                        return { row: Math.min(rowCount - 1, row + 1), col };
                    case "left":
                        return { row, col: Math.max(0, col - 1) };
                    case "right":
                        return { row, col: Math.min(colCount - 1, col + 1) };
                }
            });
            setEditingCell(null);
        },
        [rowCount, colCount]
    );

    // ── Column Resizing ───────────────────────────────────────

    const resizeColumn = useCallback((colIndex: number, newWidth: number) => {
        setColumns((prev) =>
            prev.map((col) =>
                col.index === colIndex
                    ? { ...col, width: Math.max(50, newWidth) }
                    : col
            )
        );
    }, []);

    // ── Column Reordering ─────────────────────────────────────

    const reorderColumns = useCallback(
        (fromIndex: number, toIndex: number) => {
            setColumns((prev) => {
                const updated = [...prev];
                const [moved] = updated.splice(fromIndex, 1);
                updated.splice(toIndex, 0, moved);
                return updated;
            });
        },
        []
    );

    return {
        selectedCell,
        editingCell,
        editValue,
        rowCount,
        colCount,
        columns,
        gridRef,
        selectCell,
        startEditing,
        stopEditing,
        setEditValue,
        moveSelection,
        resizeColumn,
        reorderColumns,
    };
}
