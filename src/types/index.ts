/**
 * Core type definitions for TSheet.
 * Strict TypeScript — no `any` types.
 */

import type { Timestamp } from "firebase/firestore";

// ── Document ──────────────────────────────────────────────────

export interface SpreadsheetDocument {
  id: string;
  title: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  authorId: string;
  authorName: string;
}

// ── Cell ──────────────────────────────────────────────────────

export interface CellFormat {
  bold?: boolean;
  italic?: boolean;
  color?: string;
}

export interface CellData {
  raw: string;           // raw user input, e.g. "=SUM(A1:A5)" or "42"
  computed: string;      // evaluated result as string
  updatedBy: string;
  updatedAt: Timestamp;
  format?: CellFormat;
}

/** In-memory representation used by hooks (Timestamp resolved to number). */
export interface CellDataLocal {
  raw: string;
  computed: string;
  updatedBy: string;
  updatedAt: number;
  format?: CellFormat;
}

// ── Presence ──────────────────────────────────────────────────

export interface UserPresence {
  uid: string;
  name: string;
  color: string;
  lastSeen: number;
}

// ── Identity ──────────────────────────────────────────────────

export interface UserIdentity {
  uid: string;
  displayName: string;
  color: string;
  isAnonymous: boolean;
}

// ── Spreadsheet State ─────────────────────────────────────────

export interface CellPosition {
  row: number;   // 0-indexed
  col: number;   // 0-indexed
}

export interface ColumnConfig {
  index: number;
  width: number; // px
}

export type CellMap = Record<string, CellDataLocal>;

// ── Save State ────────────────────────────────────────────────

export type SaveStatus = "idle" | "saving" | "saved" | "error";
