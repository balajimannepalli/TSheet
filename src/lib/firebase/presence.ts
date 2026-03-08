/**
 * Presence system using Firebase Realtime Database.
 *
 * Uses `.info/connected` to detect connection state and
 * `onDisconnect()` for automatic cleanup when users leave.
 */

import {
    ref,
    set,
    onValue,
    onDisconnect,
    serverTimestamp,
    remove,
    type DatabaseReference,
} from "firebase/database";
import { rtdb } from "./config";
import type { UserPresence } from "@/types";

/**
 * Set up presence for a user in a document.
 * Returns a cleanup function.
 */
export function setupPresence(
    docId: string,
    uid: string,
    name: string,
    color: string
): () => void {
    const presenceRef: DatabaseReference = ref(rtdb, `presence/${docId}/${uid}`);
    const connectedRef = ref(rtdb, ".info/connected");

    const unsubscribe = onValue(connectedRef, (snapshot) => {
        if (snapshot.val() === false) return;

        // When disconnected, remove presence entry
        onDisconnect(presenceRef)
            .remove()
            .then(() => {
                // Set presence data
                set(presenceRef, {
                    uid,
                    name,
                    color,
                    lastSeen: serverTimestamp(),
                });
            });
    });

    return () => {
        unsubscribe();
        remove(presenceRef);
    };
}

/**
 * Subscribe to presence changes for a document.
 */
export function subscribePresence(
    docId: string,
    callback: (users: UserPresence[]) => void
): () => void {
    const presenceRef = ref(rtdb, `presence/${docId}`);

    const unsubscribe = onValue(presenceRef, (snapshot) => {
        const users: UserPresence[] = [];
        if (snapshot.exists()) {
            snapshot.forEach((child) => {
                const data = child.val() as Record<string, unknown>;
                users.push({
                    uid: (data.uid as string) ?? child.key ?? "",
                    name: (data.name as string) ?? "Unknown",
                    color: (data.color as string) ?? "#888",
                    lastSeen: (data.lastSeen as number) ?? Date.now(),
                });
            });
        }
        callback(users);
    });

    return unsubscribe;
}
