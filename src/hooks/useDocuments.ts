/**
 * Real-time document list subscription hook.
 */

"use client";

import { useState, useEffect } from "react";
import { subscribeDocuments, createDocument } from "@/lib/firebase/firestore";
import type { SpreadsheetDocument } from "@/types";

export function useDocuments() {
    const [documents, setDocuments] = useState<SpreadsheetDocument[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = subscribeDocuments((docs) => {
            setDocuments(docs);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const createNewDocument = async (
        title: string,
        authorId: string,
        authorName: string
    ): Promise<string> => {
        return createDocument(title, authorId, authorName);
    };

    return { documents, loading, createNewDocument };
}
