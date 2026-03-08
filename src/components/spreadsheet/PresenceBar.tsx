/**
 * Presence bar showing active users viewing the document.
 */

"use client";

import React from "react";
import type { UserPresence } from "@/types";
import { getInitials } from "@/utils/colors";

interface PresenceBarProps {
    users: UserPresence[];
    currentUid: string;
}

export default function PresenceBar({ users, currentUid }: PresenceBarProps) {
    const otherUsers = users.filter((u) => u.uid !== currentUid);

    return (
        <div className="flex items-center gap-1">
            {otherUsers.length > 0 && (
                <span className="text-xs text-gray-500 mr-1">
                    {otherUsers.length} other{otherUsers.length > 1 ? "s" : ""} viewing
                </span>
            )}

            <div className="flex -space-x-2">
                {otherUsers.slice(0, 8).map((user) => (
                    <div
                        key={user.uid}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white border-2 border-gray-900 relative group"
                        style={{ backgroundColor: user.color }}
                        title={user.name}
                    >
                        {getInitials(user.name)}

                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
                            {user.name}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800" />
                        </div>
                    </div>
                ))}

                {otherUsers.length > 8 && (
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-gray-400 bg-gray-700 border-2 border-gray-900">
                        +{otherUsers.length - 8}
                    </div>
                )}
            </div>
        </div>
    );
}
