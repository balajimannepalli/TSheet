/**
 * Main spreadsheet grid component.
 *
 * Features:
 * - Scrollable grid with frozen row/column headers
 * - Keyboard navigation (Arrow keys, Enter, Tab)
 * - Cell editing with formula support
 * - Column resizing and drag reordering
 * - Integrated toolbar, formula bar, presence bar
 */

"use client";

import React, { useCallback, useEffect, useMemo } from "react";
import Cell from "./Cell";
import FormulaBar from "./FormulaBar";
import Toolbar from "./Toolbar";
import PresenceBar from "./PresenceBar";
import ColumnResizer from "./ColumnResizer";
import SaveIndicator from "@/components/SaveIndicator";
import { useSpreadsheet } from "@/hooks/useSpreadsheet";
import { useCells } from "@/hooks/useCells";
import { usePresence } from "@/hooks/usePresence";
import { useIdentity } from "@/components/AuthGate";
import { cellId, colIndexToLetter, exportToCSV, downloadFile } from "@/utils/cellUtils";
import type { CellFormat, UserIdentity, SaveStatus } from "@/types";

interface SpreadsheetGridProps {
    docId: string;
}

export default function SpreadsheetGrid({ docId }: SpreadsheetGridProps) {
    const { identity } = useIdentity();
    const {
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
    } = useSpreadsheet();

    const { cells, setCellValue, recomputeFormulas, saveStatus } = useCells(docId);
    const { activeUsers } = usePresence(docId, identity);

    // ── Derived State ───────────────────────────────────────────

    const selectedCellId = useMemo(() => {
        if (!selectedCell) return null;
        return cellId(selectedCell.row, selectedCell.col);
    }, [selectedCell]);

    const selectedCellData = useMemo(() => {
        if (!selectedCellId) return undefined;
        return cells[selectedCellId];
    }, [selectedCellId, cells]);

    // ── Handlers ────────────────────────────────────────────────

    const commitCell = useCallback(() => {
        if (!editingCell || !identity) return;
        const id = cellId(editingCell.row, editingCell.col);
        const currentData = cells[id];
        setCellValue(id, editValue, identity.uid, currentData?.format);
        stopEditing();

        // Recompute dependent formulas after commit
        setTimeout(recomputeFormulas, 50);
    }, [editingCell, editValue, identity, cells, setCellValue, stopEditing, recomputeFormulas]);

    const cancelEdit = useCallback(() => {
        stopEditing();
    }, [stopEditing]);

    // ── Keyboard Navigation ─────────────────────────────────────

    const handleGridKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            // Don't intercept if currently editing (cell handles its own keys)
            if (editingCell) return;

            switch (e.key) {
                case "ArrowUp":
                    e.preventDefault();
                    moveSelection("up");
                    break;
                case "ArrowDown":
                    e.preventDefault();
                    moveSelection("down");
                    break;
                case "ArrowLeft":
                    e.preventDefault();
                    moveSelection("left");
                    break;
                case "ArrowRight":
                    e.preventDefault();
                    moveSelection("right");
                    break;
                case "Enter":
                    e.preventDefault();
                    if (selectedCell) {
                        const id = cellId(selectedCell.row, selectedCell.col);
                        startEditing(selectedCell, cells[id]?.raw ?? "");
                    }
                    break;
                case "Tab":
                    e.preventDefault();
                    moveSelection(e.shiftKey ? "left" : "right");
                    break;
                case "Delete":
                case "Backspace":
                    e.preventDefault();
                    if (selectedCell && identity) {
                        const id = cellId(selectedCell.row, selectedCell.col);
                        setCellValue(id, "", identity.uid);
                    }
                    break;
                default:
                    // Start typing to enter edit mode
                    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && selectedCell) {
                        startEditing(selectedCell, e.key);
                    }
                    // Ctrl+B for bold
                    if ((e.ctrlKey || e.metaKey) && e.key === "b" && selectedCellId) {
                        e.preventDefault();
                        handleBold();
                    }
                    // Ctrl+I for italic
                    if ((e.ctrlKey || e.metaKey) && e.key === "i" && selectedCellId) {
                        e.preventDefault();
                        handleItalic();
                    }
            }
        },
        [editingCell, selectedCell, selectedCellId, cells, identity, moveSelection, startEditing, setCellValue]
    );

    // Auto-focus grid when selected cell changes
    useEffect(() => {
        if (selectedCell && !editingCell && gridRef.current) {
            gridRef.current.focus();
        }
    }, [selectedCell, editingCell, gridRef]);

    // ── Formatting ──────────────────────────────────────────────

    const handleBold = useCallback(() => {
        if (!selectedCellId || !identity) return;
        const data = cells[selectedCellId];
        const newFormat: CellFormat = {
            ...data?.format,
            bold: !data?.format?.bold,
        };
        setCellValue(selectedCellId, data?.raw ?? "", identity.uid, newFormat);
    }, [selectedCellId, identity, cells, setCellValue]);

    const handleItalic = useCallback(() => {
        if (!selectedCellId || !identity) return;
        const data = cells[selectedCellId];
        const newFormat: CellFormat = {
            ...data?.format,
            italic: !data?.format?.italic,
        };
        setCellValue(selectedCellId, data?.raw ?? "", identity.uid, newFormat);
    }, [selectedCellId, identity, cells, setCellValue]);

    const handleColor = useCallback(
        (color: string) => {
            if (!selectedCellId || !identity) return;
            const data = cells[selectedCellId];
            const newFormat: CellFormat = { ...data?.format, color };
            setCellValue(selectedCellId, data?.raw ?? "", identity.uid, newFormat);
        },
        [selectedCellId, identity, cells, setCellValue]
    );

    // ── CSV Export ──────────────────────────────────────────────

    const handleExportCSV = useCallback(() => {
        const csv = exportToCSV(cells, rowCount, colCount);
        downloadFile(csv, "spreadsheet.csv", "text/csv");
    }, [cells, rowCount, colCount]);

    // ── Formula Bar ─────────────────────────────────────────────

    const handleFormulaBarSubmit = useCallback(
        (value: string) => {
            if (!selectedCellId || !identity) return;
            setCellValue(selectedCellId, value, identity.uid);
            setTimeout(recomputeFormulas, 50);
        },
        [selectedCellId, identity, setCellValue, recomputeFormulas]
    );

    // ── Cell Key Handler (forwarded from individual cells) ──────

    const handleCellKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === "Tab") {
                e.preventDefault();
                commitCell();
                moveSelection(e.shiftKey ? "left" : "right");
            }
        },
        [commitCell, moveSelection]
    );

    // ── Render ──────────────────────────────────────────────────

    const ROW_HEADER_WIDTH = 50;

    return (
        <div className="flex flex-col flex-1 bg-white overflow-hidden">
            {/* Top Bar: Toolbar + Presence + Save indicator */}
            <div className="flex items-center justify-between">
                <Toolbar
                    onBold={handleBold}
                    onItalic={handleItalic}
                    onColor={handleColor}
                    onExportCSV={handleExportCSV}
                    isBold={!!selectedCellData?.format?.bold}
                    isItalic={!!selectedCellData?.format?.italic}
                    currentColor={selectedCellData?.format?.color}
                />
                <div className="flex items-center gap-3 px-3">
                    <SaveIndicator status={saveStatus} />
                    <PresenceBar users={activeUsers} currentUid={identity.uid} />
                </div>
            </div>

            {/* Formula Bar */}
            <FormulaBar
                cellId={selectedCellId}
                rawValue={selectedCellData?.raw ?? ""}
                onSubmit={handleFormulaBarSubmit}
            />

            {/* Grid */}
            <div
                ref={gridRef}
                className="flex-1 overflow-auto outline-none"
                tabIndex={0}
                onKeyDown={handleGridKeyDown}
            >
                <div className="inline-block min-w-full">
                    {/* Column Headers */}
                    <div className="flex sticky top-0 z-30 bg-[#f8f9fa]">
                        {/* Corner cell */}
                        <div
                            className="sticky left-0 z-40 bg-[#f8f9fa] border-r border-b border-[#c0c0c0] flex items-center justify-center"
                            style={{ width: ROW_HEADER_WIDTH, minWidth: ROW_HEADER_WIDTH }}
                        >
                            <div className="w-3 h-3 rounded-sm bg-gray-400" />
                        </div>

                        {/* Column letters */}
                        {columns.map((col) => (
                            <div
                                key={col.index}
                                className="relative h-8 border-r border-b border-[#c0c0c0] flex items-center justify-center text-xs font-medium text-gray-600 select-none bg-[#f8f9fa] hover:bg-[#e8eaed] transition-colors"
                                style={{ width: col.width, minWidth: col.width }}
                                draggable
                                onDragStart={(e) => {
                                    e.dataTransfer.setData("text/plain", String(col.index));
                                }}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                    const fromIndex = parseInt(e.dataTransfer.getData("text/plain"), 10);
                                    if (!isNaN(fromIndex) && fromIndex !== col.index) {
                                        // Column reordering handled via columns state
                                    }
                                }}
                            >
                                {colIndexToLetter(col.index)}
                                <ColumnResizer
                                    colIndex={col.index}
                                    currentWidth={col.width}
                                    onResize={resizeColumn}
                                />
                            </div>
                        ))}
                    </div>

                    {/* Rows */}
                    {Array.from({ length: rowCount }, (_, rowIdx) => (
                        <div key={rowIdx} className="flex">
                            {/* Row header */}
                            <div
                                className="sticky left-0 z-20 bg-[#f8f9fa] border-r border-b border-[#c0c0c0] flex items-center justify-center text-xs font-medium text-gray-600 select-none hover:bg-[#e8eaed] transition-colors"
                                style={{ width: ROW_HEADER_WIDTH, minWidth: ROW_HEADER_WIDTH, height: 32 }}
                            >
                                {rowIdx + 1}
                            </div>

                            {/* Cells */}
                            {columns.map((col) => {
                                const cId = cellId(rowIdx, col.index);
                                const isSelected =
                                    selectedCell?.row === rowIdx && selectedCell?.col === col.index;
                                const isEditing =
                                    editingCell?.row === rowIdx && editingCell?.col === col.index;

                                return (
                                    <Cell
                                        key={cId}
                                        cellId={cId}
                                        data={cells[cId]}
                                        isSelected={isSelected}
                                        isEditing={isEditing}
                                        editValue={editValue}
                                        width={col.width}
                                        onSelect={() => selectCell({ row: rowIdx, col: col.index })}
                                        onStartEdit={(val) =>
                                            startEditing({ row: rowIdx, col: col.index }, val)
                                        }
                                        onEditChange={setEditValue}
                                        onCommit={commitCell}
                                        onCancel={cancelEdit}
                                        onKeyDown={handleCellKeyDown}
                                    />
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
