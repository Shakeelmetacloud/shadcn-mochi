"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import apiClient from "@/lib/apiClient";
import { endpoints } from "@/lib/endpoints";
import { normalizeListResponse } from "@/lib/utils";
import { buildAppError, extractMessage } from "@/lib/error-utils";

export interface ChatSummary {
  id: string;
  identity: string;
  key: string;
  name: string;
  updated: string;
}

export interface ChatMessage {
  id: string;
  body: string;
  created: number | string;
  created_local?: string;
  identity?: string;
  member?: string;
  name?: string;
  attachments?: unknown[];
}

export interface NewChatMember {
  id: string;
  name: string;
  email?: string;
  identity?: string;
  class?: string;
}

export const useChat = () => {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>({});
  const [availableMembers, setAvailableMembers] = useState<NewChatMember[]>([]);
  const [loadingNewChat, setLoadingNewChat] = useState(false);
  const [loadingChats, setLoadingChats] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchChats = useCallback(async () => {
    try {
      setLoadingChats(true);
      setError(null);
      const { data } = await apiClient.get(endpoints.chat.list);
      const normalized = normalizeListResponse<ChatSummary>(
        (data as { data?: unknown })?.data ?? data
      );
      setChats(Array.isArray(normalized) ? normalized : []);
    } catch (err: any) {
      const message = extractMessage(err, "Failed to load chats");
      setError(message);
      toast.error(message);
      throw buildAppError(message, err);
    } finally {
      setLoadingChats(false);
    }
  }, []);

  const openNewChat = useCallback(async () => {
    try {
      setLoadingNewChat(true);
      const { data } = await apiClient.get(endpoints.chat.new);
      const payload = (data as { data?: unknown })?.data ?? data;
      const normalized = normalizeListResponse<NewChatMember>(
        (payload as { friends?: unknown })?.friends ?? payload
      );
      setAvailableMembers(Array.isArray(normalized) ? normalized : []);
    } catch (err: any) {
      const message = extractMessage(err, "Unable to load contacts");
      toast.error(message);
      throw buildAppError(message, err);
    } finally {
      setLoadingNewChat(false);
    }
  }, []);

  const fetchMessages = useCallback(
    async (chatId: string, page = 1, limit = 20) => {
      try {
        setLoadingMessages(true);
        setError(null);
        const { data } = await apiClient.get(endpoints.chat.messages(chatId), {
          params: { chat: chatId, page, limit }
        });
        const payload = (data as { data?: unknown })?.data ?? data;
        const messagesPayload =
          (payload as { messages?: unknown })?.messages ?? payload;
        const normalized = normalizeListResponse<ChatMessage>(messagesPayload);
        const cleaned = normalized.map((message) => ({
          id: message.id,
          body: message.body ?? "",
          created: message.created,
          created_local:
            message.created_local ??
            (message as unknown as { createdLocal?: string }).createdLocal ??
            "",
          identity: message.identity ?? message.member ?? "",
          member: message.member,
          name: message.name ?? message.identity ?? "",
          attachments: Array.isArray(message.attachments)
            ? message.attachments
            : []
        }));
        setMessages((prev) => ({
          ...prev,
          [chatId]: cleaned
        }));
      } catch (err: any) {
        const message = extractMessage(err, "Failed to load messages");
        setError(message);
        toast.error(message);
        throw buildAppError(message, err);
      } finally {
        setLoadingMessages(false);
      }
    },
    []
  );

  const sendMessage = useCallback(
    async (chatId: string, body: string) => {
      if (!body.trim()) return;
      try {
        setError(null);
        await apiClient.post(endpoints.chat.send(chatId), null, {
          params: { chat: chatId, body }
        });
        await fetchMessages(chatId);
      } catch (err: any) {
        const message = extractMessage(err, "Failed to send message");
        setError(message);
        toast.error(message);
        throw buildAppError(message, err);
      }
    },
    [fetchMessages]
  );

  const createChat = useCallback(
    async (name: string, friendIds: string[]): Promise<string | null> => {
      try {
        setError(null);
        const formData = new FormData();
        formData.append("name", name);
        friendIds.forEach((id) => formData.append(id, "true"));
        const { data } = await apiClient.post(endpoints.chat.create, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        toast.success("Chat created");
        await fetchChats();
        return (data as { data?: { id?: string } })?.data?.id ?? null;
      } catch (err: any) {
        const message = extractMessage(err, "Unable to create chat");
        setError(message);
        toast.error(message);
        throw buildAppError(message, err);
      }
    },
    [fetchChats]
  );

  const renameChat = useCallback(
    async (chatId: string, name: string) => {
      try {
        setError(null);
        await apiClient.put(endpoints.chat.detail(chatId), { name });
        await fetchChats();
      } catch (err: any) {
        const message = extractMessage(err, "Unable to rename chat");
        setError(message);
        toast.error(message);
        throw buildAppError(message, err);
      }
    },
    [fetchChats]
  );

  const deleteChat = useCallback(async (chatId: string) => {
    try {
      setError(null);
      await apiClient.delete(endpoints.chat.detail(chatId));
      setChats((prev) => prev.filter((chat) => chat.id !== chatId));
      toast.success("Chat removed");
    } catch (err: any) {
      const message = extractMessage(err, "Unable to delete chat");
      setError(message);
      toast.error(message);
      throw buildAppError(message, err);
    }
  }, []);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  return useMemo(
    () => ({
      chats,
      messages,
      availableMembers,
      loadingChats,
      loadingNewChat,
      loadingMessages,
      error,
      fetchChats,
      fetchMessages,
      sendMessage,
      createChat,
      renameChat,
      deleteChat,
      openNewChat
    }),
    [
      chats,
      messages,
      availableMembers,
      loadingChats,
      loadingNewChat,
      loadingMessages,
      error,
      fetchChats,
      fetchMessages,
      sendMessage,
      createChat,
      renameChat,
      deleteChat,
      openNewChat
    ]
  );
};
