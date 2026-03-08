/**
 * Deterministic color generation for user presence.
 * Each user gets a unique, visually distinct color based on their UID.
 */

const PRESENCE_COLORS = [
    "#EF4444", // red
    "#F97316", // orange
    "#EAB308", // yellow
    "#22C55E", // green
    "#14B8A6", // teal
    "#3B82F6", // blue
    "#6366F1", // indigo
    "#A855F7", // purple
    "#EC4899", // pink
    "#F43F5E", // rose
    "#06B6D4", // cyan
    "#84CC16", // lime
] as const;

/**
 * Hash a string to a number (djb2).
 */
function hashString(str: string): number {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
        hash = (hash * 33) ^ str.charCodeAt(i);
    }
    return Math.abs(hash);
}

/**
 * Get a deterministic color for a user ID.
 */
export function getUserColor(uid: string): string {
    const index = hashString(uid) % PRESENCE_COLORS.length;
    return PRESENCE_COLORS[index];
}

/**
 * Generate initials from a display name.
 */
export function getInitials(name: string): string {
    return name
        .split(" ")
        .map((w) => w[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();
}
