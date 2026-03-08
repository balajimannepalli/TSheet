/**
 * Firestore service layer.
 * CRUD operations for documents and cells with real-time listeners.
 */

import {
    collection,
    doc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp,
    type DocumentData,
    setDoc,
} from "firebase/firestore";

/** Race a promise against a timeout (ms). Resolves when either finishes. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | void> {
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, ms));
    return Promise.race([promise, timeout]);
}
import { db } from "./config";
import type { SpreadsheetDocument, CellData, CellDataLocal, CellFormat } from "@/types";

// ── Documents ─────────────────────────────────────────────────

const DOCS_COLLECTION = "documents";

/**
 * Create a new spreadsheet document.
 *
 * Uses doc() to pre-generate a local ID, then races setDoc against
 * a timeout. If Firestore doesn't confirm within 5s (e.g. bad credentials
 * or offline), we still return the ID — the write will sync later.
 */
export async function createDocument(
    title: string,
    authorId: string,
    authorName: string
): Promise<string> {
    const docRef = doc(collection(db, DOCS_COLLECTION));

    const writePromise = setDoc(docRef, {
        title,
        authorId,
        authorName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    // Race against a 5-second timeout so the UI never hangs.
    // The local Firestore cache will still hold the write.
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, 5000));
    await Promise.race([writePromise, timeout]);

    return docRef.id;
}

/**
 * Update document metadata (e.g. title or updatedAt timestamp).
 */
export async function updateDocument(
    docId: string,
    data: Partial<Pick<SpreadsheetDocument, "title">>
): Promise<void> {
    await withTimeout(
        updateDoc(doc(db, DOCS_COLLECTION, docId), {
            ...data,
            updatedAt: serverTimestamp(),
        }),
        5000
    );
}

/**
 * Delete a document.
 */
export async function deleteDocument(docId: string): Promise<void> {
    await deleteDoc(doc(db, DOCS_COLLECTION, docId));
}

/**
 * Subscribe to real-time document list.
 */
export function subscribeDocuments(
    callback: (docs: SpreadsheetDocument[]) => void
): () => void {
    const q = query(
        collection(db, DOCS_COLLECTION),
        orderBy("updatedAt", "desc")
    );

    return onSnapshot(q, (snapshot) => {
        const docs: SpreadsheetDocument[] = snapshot.docs.map((d) => {
            const data = d.data() as DocumentData;
            return {
                id: d.id,
                title: data.title as string,
                createdAt: data.createdAt,
                updatedAt: data.updatedAt,
                authorId: data.authorId as string,
                authorName: data.authorName as string,
            } as SpreadsheetDocument;
        });
        callback(docs);
    });
}

// ── Cells ─────────────────────────────────────────────────────

/**
 * Update a single cell in a document.
 */
export async function updateCell(
    docId: string,
    cellId: string,
    raw: string,
    computed: string,
    updatedBy: string,
    format?: CellFormat
): Promise<void> {
    const cellRef = doc(db, DOCS_COLLECTION, docId, "cells", cellId);
    const data: Partial<CellData> = {
        raw,
        computed,
        updatedBy,
        updatedAt: serverTimestamp() as CellData["updatedAt"],
    };
    if (format !== undefined) {
        data.format = format;
    }
    await withTimeout(setDoc(cellRef, data, { merge: true }), 5000);
}

/**
 * Subscribe to real-time cell updates for a document.
 */
export function subscribeCells(
    docId: string,
    callback: (cells: Record<string, CellDataLocal>) => void
): () => void {
    const cellsRef = collection(db, DOCS_COLLECTION, docId, "cells");

    return onSnapshot(cellsRef, (snapshot) => {
        const cells: Record<string, CellDataLocal> = {};
        snapshot.docs.forEach((d) => {
            const data = d.data() as DocumentData;
            cells[d.id] = {
                raw: (data.raw as string) ?? "",
                computed: (data.computed as string) ?? "",
                updatedBy: (data.updatedBy as string) ?? "",
                updatedAt: data.updatedAt?.toMillis?.() ?? Date.now(),
                format: data.format as CellFormat | undefined,
            };
        });
        callback(cells);
    });
}
