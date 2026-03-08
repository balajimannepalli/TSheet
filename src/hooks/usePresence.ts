/**
 * Presence hook using Firebase Realtime Database.
 * Tracks active users viewing a document.
 */

"use client";

import { useState, useEffect } from "react";
import { setupPresence, subscribePresence } from "@/lib/firebase/presence";
import type { UserPresence, UserIdentity } from "@/types";

export function usePresence(docId: string, identity: UserIdentity | null) {
    const [activeUsers, setActiveUsers] = useState<UserPresence[]>([]);

    // Set up presence for the current user
    useEffect(() => {
        if (!docId || !identity) return;

        const cleanup = setupPresence(
            docId,
            identity.uid,
            identity.displayName,
            identity.color
        );

        return cleanup;
    }, [docId, identity]);

    // Subscribe to presence changes
    useEffect(() => {
        if (!docId) return;

        const unsubscribe = subscribePresence(docId, (users) => {
            setActiveUsers(users);
        });

        return unsubscribe;
    }, [docId]);

    return { activeUsers };
}
