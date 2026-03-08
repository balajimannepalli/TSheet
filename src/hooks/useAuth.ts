/**
 * Authentication hook.
 * Manages auth state, Google sign-in, and anonymous identity.
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import type { User } from "firebase/auth";
import { onAuthChange, signInWithGoogle, signOut } from "@/lib/firebase/auth";
import { getUserColor } from "@/utils/colors";
import type { UserIdentity } from "@/types";

const DISPLAY_NAME_KEY = "tsheet_display_name";

export function useAuth() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [displayName, setDisplayName] = useState<string>("");
    const [identity, setIdentity] = useState<UserIdentity | null>(null);

    // Listen to Firebase Auth state
    useEffect(() => {
        const unsubscribe = onAuthChange((firebaseUser) => {
            setUser(firebaseUser);
            setLoading(false);

            if (firebaseUser) {
                const name = firebaseUser.displayName ?? displayName;
                setIdentity({
                    uid: firebaseUser.uid,
                    displayName: name,
                    color: getUserColor(firebaseUser.uid),
                    isAnonymous: false,
                });
            }
        });
        return unsubscribe;
    }, [displayName]);

    // Restore saved display name for anonymous users
    useEffect(() => {
        const savedName = localStorage.getItem(DISPLAY_NAME_KEY);
        if (savedName) {
            setDisplayName(savedName);
        }
    }, []);

    const handleGoogleSignIn = useCallback(async () => {
        try {
            await signInWithGoogle();
        } catch (error: unknown) {
            console.error("Google sign-in failed:", error);
        }
    }, []);

    const handleSignOut = useCallback(async () => {
        await signOut();
        setIdentity(null);
        setDisplayName("");
        localStorage.removeItem(DISPLAY_NAME_KEY);
    }, []);

    const setAnonymousName = useCallback((name: string) => {
        const uid = `anon_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        setDisplayName(name);
        localStorage.setItem(DISPLAY_NAME_KEY, name);
        const anonIdentity: UserIdentity = {
            uid,
            displayName: name,
            color: getUserColor(uid),
            isAnonymous: true,
        };
        setIdentity(anonIdentity);
    }, []);

    return {
        user,
        identity,
        loading,
        displayName,
        signInWithGoogle: handleGoogleSignIn,
        signOut: handleSignOut,
        setAnonymousName,
    };
}
