/**
 * Spreadsheet cell utilities.
 * Handles column letter ↔ index conversions, cell ID generation,
 * range expansion, and CSV export.
 */

import type { CellMap } from "@/types";

// ── Column Helpers ────────────────────────────────────────────

/**
 * Convert 0-based column index to letter(s). 0→A, 25→Z, 26→AA.
 */
export function colIndexToLetter(index: number): string {
    let result = "";
    let n = index;
    while (n >= 0) {
        result = String.fromCharCode((n % 26) + 65) + result;
        n = Math.floor(n / 26) - 1;
    }
    return result;
}

/**
 * Convert column letter(s) to 0-based index. A→0, Z→25, AA→26.
 */
export function letterToColIndex(letters: string): number {
    let result = 0;
    for (let i = 0; i < letters.length; i++) {
        result = result * 26 + (letters.charCodeAt(i) - 64);
    }
    return result - 1;
}

// ── Cell ID ───────────────────────────────────────────────────

/**
 * Build a cell ID like "A1" from 0-based row/col.
 */
export function cellId(row: number, col: number): string {
    return `${colIndexToLetter(col)}${row + 1}`;
}

/**
 * Parse a cell ID like "A1" into { row, col } (0-based).
 */
export function parseCellId(id: string): { row: number; col: number } {
    const match = id.match(/^([A-Z]+)(\d+)$/);
    if (!match) return { row: 0, col: 0 };
    const col = letterToColIndex(match[1]);
    const row = parseInt(match[2], 10) - 1;
    return { row, col };
}

// ── Range Expansion ───────────────────────────────────────────

/**
 * Expand a range like "A1:B3" into an array of cell IDs.
 */
export function expandRange(range: string): string[] {
    const [start, end] = range.split(":");
    if (!start || !end) return [];

    const startPos = parseCellId(start);
    const endPos = parseCellId(end);

    const ids: string[] = [];
    const minRow = Math.min(startPos.row, endPos.row);
    const maxRow = Math.max(startPos.row, endPos.row);
    const minCol = Math.min(startPos.col, endPos.col);
    const maxCol = Math.max(startPos.col, endPos.col);

    for (let r = minRow; r <= maxRow; r++) {
        for (let c = minCol; c <= maxCol; c++) {
            ids.push(cellId(r, c));
        }
    }
    return ids;
}

// ── CSV Export ────────────────────────────────────────────────

/**
 * Export cell data to CSV string.
 */
export function exportToCSV(
    cells: CellMap,
    rowCount: number,
    colCount: number
): string {
    const rows: string[] = [];
    for (let r = 0; r < rowCount; r++) {
        const cols: string[] = [];
        for (let c = 0; c < colCount; c++) {
            const id = cellId(r, c);
            const value = cells[id]?.computed ?? "";
            // Escape double quotes and wrap in quotes if contains comma/newline
            const escaped = value.replace(/"/g, '""');
            if (
                escaped.includes(",") ||
                escaped.includes("\n") ||
                escaped.includes('"')
            ) {
                cols.push(`"${escaped}"`);
            } else {
                cols.push(escaped);
            }
        }
        rows.push(cols.join(","));
    }
    return rows.join("\n");
}

/**
 * Download a string as a file.
 */
export function downloadFile(
    content: string,
    filename: string,
    mimeType: string
): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}
