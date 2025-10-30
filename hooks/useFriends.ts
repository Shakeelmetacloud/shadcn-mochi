"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import apiClient from "@/lib/apiClient";
import { endpoints } from "@/lib/endpoints";
import { normalizeListResponse } from "@/lib/utils";
import { buildAppError, extractMessage } from "@/lib/error-utils";

type FriendStatus = "accepted" | "pending" | "requested" | string;

export interface FriendEntry {
    id: string;
    name?: string;
    email?: string;
    status?: FriendStatus;
    fingerprint?: string;
    identity?: string;
    class?: string;
    [key: string]: unknown;
}

export const useFriends = () => {
    const [friends, setFriends] = useState<FriendEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchFriends = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const { data } = await apiClient.get(endpoints.friends.list);
            const friendsPayload =
                (data as { data?: { friends?: FriendEntry[] } }).data?.friends ??
                (data as { friends?: FriendEntry[] }).friends ??
                data;

            setFriends(normalizeListResponse<FriendEntry>(friendsPayload));
        } catch (err: any) {
            const message = extractMessage(err, "Unable to load friends");
            setError(message);
            toast.error(message);
            throw buildAppError(message, err);
        } finally {
            setLoading(false);
        }
    }, []);

    const searchUsers = useCallback(async (query: string) => {
        if (!query.trim()) return [] as FriendEntry[];
        try {
            const { data } = await apiClient.get(endpoints.friends.search, {
                params: { search: query },
            });
            return normalizeListResponse<FriendEntry>(data);
        } catch (err: any) {
            const message = extractMessage(err, "Unable to search users");
            setError(message);
            toast.error(message);
            throw buildAppError(message, err);
        }
    }, []);

    const inviteEmail = useCallback(async (email: string) => {
        try {
            setError(null);
            await apiClient.post(endpoints.friends.invite, { email });
            toast.success("Invite sent");
        } catch (err: any) {
            const message = extractMessage(err, "Unable to send invite");
            setError(message);
            toast.error(message);
            throw buildAppError(message, err);
        }
    }, []);

    const addFriend = useCallback(
        async (friendId: string, name: string) => {
            try {
                setError(null);
                await apiClient.post(endpoints.friends.create, null, {
                    params: { id: friendId, name },
                });
                await fetchFriends();
                toast.success("Friend added");
            } catch (err: any) {
                const message = extractMessage(err, "Unable to add friend");
                setError(message);
                toast.error(message);
                throw buildAppError(message, err);
            }
        },
        [fetchFriends]
    );

    const acceptRequest = useCallback(
        async (id: string) => {
            try {
                setError(null);
                await apiClient.post(endpoints.friends.accept, { id });
                await fetchFriends();
                toast.success("Request accepted");
            } catch (err: any) {
                const message = extractMessage(err, "Unable to accept request");
                setError(message);
                toast.error(message);
                throw buildAppError(message, err);
            }
        },
        [fetchFriends]
    );

    const ignoreRequest = useCallback(
        async (id: string) => {
            try {
                setError(null);
                await apiClient.post(endpoints.friends.ignore, { id });
                await fetchFriends();
                toast.success("Request ignored");
            } catch (err: any) {
                const message = extractMessage(err, "Unable to ignore request");
                setError(message);
                toast.error(message);
                throw buildAppError(message, err);
            }
        },
        [fetchFriends]
    );

    const deleteFriend = useCallback(
        async (friendId: string) => {
            try {
                setError(null);
                await apiClient.post(endpoints.friends.delete, null, {
                    params: { id: friendId },
                });
                await fetchFriends();
                toast.success("Friend removed");
            } catch (err: any) {
                const message = extractMessage(err, "Unable to delete friend");
                setError(message);
                toast.error(message);
                throw buildAppError(message, err);
            }
        },
        [fetchFriends]
    );

    useEffect(() => {
        fetchFriends().catch(() => undefined);
    }, [fetchFriends]);

    return useMemo(
        () => ({
            friends,
            loading,
            error,
            fetchFriends,
            searchUsers,
            inviteEmail,
            addFriend,
            acceptRequest,
            ignoreRequest,
            deleteFriend,
        }),
        [
            friends,
            loading,
            error,
            fetchFriends,
            searchUsers,
            inviteEmail,
            addFriend,
            acceptRequest,
            ignoreRequest,
            deleteFriend,
        ]
    );
};
