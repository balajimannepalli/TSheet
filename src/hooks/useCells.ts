/**
 * Real-time cell data subscription and update hook.
 * Handles cell updates with save state tracking.
 */

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { subscribeCells, updateCell } from "@/lib/firebase/firestore";
import { updateDocument } from "@/lib/firebase/firestore";
import { computeCellValue } from "@/utils/formulaParser";
import type { CellMap, CellFormat, SaveStatus } from "@/types";

export function useCells(docId: string) {
    const [cells, setCells] = useState<CellMap>({});
    const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
    const pendingSaves = useRef(0);

    // Subscribe to real-time cell updates
    useEffect(() => {
        if (!docId) return;

        const unsubscribe = subscribeCells(docId, (remoteCells) => {
            setCells(remoteCells);
        });

        return unsubscribe;
    }, [docId]);

    /**
     * Update a cell's value. Computes formula results and persists to Firestore.
     */
    const setCellValue = useCallback(
        async (cellId: string, raw: string, userId: string, format?: CellFormat) => {
            // Optimistic local update
            const computed = computeCellValue(raw, cells);
            setCells((prev) => ({
                ...prev,
                [cellId]: {
                    raw,
                    computed,
                    updatedBy: userId,
                    updatedAt: Date.now(),
                    format: format ?? prev[cellId]?.format,
                },
            }));

            // Persist to Firestore
            setSaveStatus("saving");
            pendingSaves.current++;

            try {
                await updateCell(
                    docId,
                    cellId,
                    raw,
                    computed,
                    userId,
                    format ?? cells[cellId]?.format
                );
                // Also update document's updatedAt
                await updateDocument(docId, {});
            } catch (error: unknown) {
                console.error("Failed to save cell:", error);
                setSaveStatus("error");
                return;
            } finally {
                pendingSaves.current--;
                if (pendingSaves.current === 0) {
                    setSaveStatus("saved");
                    // Reset to idle after 2 seconds
                    setTimeout(() => {
                        setSaveStatus((current) => (current === "saved" ? "idle" : current));
                    }, 2000);
                }
            }
        },
        [docId, cells]
    );

    /**
     * Recompute all formula cells (triggered when dependencies change).
     */
    const recomputeFormulas = useCallback(() => {
        setCells((prev) => {
            const updated = { ...prev };
            let changed = false;
            for (const [id, cell] of Object.entries(updated)) {
                if (cell.raw.startsWith("=")) {
                    const newComputed = computeCellValue(cell.raw, updated);
                    if (newComputed !== cell.computed) {
                        updated[id] = { ...cell, computed: newComputed };
                        changed = true;
                    }
                }
            }
            return changed ? updated : prev;
        });
    }, []);

    return {
        cells,
        setCellValue,
        recomputeFormulas,
        saveStatus,
    };
}
