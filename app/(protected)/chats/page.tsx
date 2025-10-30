"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Loader2,
  Menu,
  MessageCircle,
  MoreVertical,
  Paperclip,
  Plus,
  Search,
  Send,
  Smile
} from "lucide-react";
import { toast } from "sonner";
import { useChat, type NewChatMember } from "@/hooks/useChat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

type ChatListItem = {
  id: string;
  name: string;
  updated: string;
  preview: string;
  unread?: number;
};

type ChatMessageItem = {
  id: string;
  body: string;
  createdAt: string;
  rawTimestamp?: number | string;
  sender: string;
  mine?: boolean;
  attachments?: unknown[];
};

const demoChats: ChatListItem[] = [
  {
    id: "demo-design",
    name: "Design Crew",
    updated: "2m ago",
    preview: "Let's review the dashboard polish today.",
    unread: 2
  },
  {
    id: "demo-product",
    name: "Product Sync",
    updated: "1h ago",
    preview: "Roadmap updates are ready for feedback."
  },
  {
    id: "demo-support",
    name: "Support Escalations",
    updated: "Yesterday",
    preview: "Ticket #4827 has been resolved."
  }
];

const demoMessages: Record<string, ChatMessageItem[]> = {
  "demo-design": [
    {
      id: "demo-message-1",
      body: "Morning team! Sharing the latest mockups shortly.",
      created: "09:24",
      sender: "You",
      mine: true
    },
    {
      id: "demo-message-2",
      body: "Perfect. I'll prep the copy variations in the meantime.",
      created: "09:26",
      sender: "Milo"
    },
    {
      id: "demo-message-3",
      body: "New color tokens feel aligned with the branding refresh.",
      created: "09:41",
      sender: "June"
    }
  ],
  "demo-product": [
    {
      id: "demo-message-4",
      body: "Reminder: we present the roadmap to leadership tomorrow.",
      created: "16:02",
      sender: "Ari"
    }
  ],
  "demo-support": [
    {
      id: "demo-message-5",
      body: "Escalation resolved. Customer confirmed the fix works.",
      created: "Yesterday 18:47",
      sender: "Alex"
    }
  ]
};

export default function ChatsPage() {
  const {
    chats,
    messages,
    loadingChats,
    loadingMessages,
    loadingNewChat,
    sendMessage,
    createChat,
    fetchMessages,
    openNewChat,
    availableMembers,
    error
  } = useChat();

  const hasRealtimeData = chats.length > 0;

  const normalizedChats = useMemo<ChatListItem[]>(() => {
    if (!hasRealtimeData) return demoChats;
    return chats.map((chat) => {
      const lastMessage = messages[chat.id]?.[messages[chat.id].length - 1];
      return {
        id: chat.id,
        name: chat.name ?? "Conversation",
        updated: chat.updated ?? "",
        preview: lastMessage?.body ?? "Open conversation"
      };
    });
  }, [chats, hasRealtimeData, messages]);

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [composerValue, setComposerValue] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);
  const [newChatName, setNewChatName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  useEffect(() => {
    if (!normalizedChats.length) return;
    setActiveChatId((prev) => prev ?? normalizedChats[0].id);
  }, [normalizedChats]);

  useEffect(() => {
    if (!activeChatId || !hasRealtimeData) return;
    fetchMessages(activeChatId);
  }, [activeChatId, fetchMessages, hasRealtimeData]);

  useEffect(() => {
    if (createDialogOpen) {
      openNewChat().catch(() => {
        setCreateDialogOpen(false);
      });
    } else {
      setCreatingChat(false);
      setSelectedMembers([]);
      setNewChatName("");
    }
  }, [createDialogOpen, openNewChat]);

  const activeChat = normalizedChats.find((chat) => chat.id === activeChatId) ?? null;
  const displayedMessages: ChatMessageItem[] = useMemo(() => {
    if (!activeChatId) return [];
    if (!hasRealtimeData) {
      return demoMessages[activeChatId] ?? [];
    }
    const chatMessages = messages[activeChatId] ?? [];
    return chatMessages.map((message) => ({
      id: message.id,
      body: message.body,
      createdAt:
        message.created_local ??
        (typeof message.created === "number"
          ? new Date(message.created * 1000).toLocaleString()
          : String(message.created ?? "")),
      rawTimestamp: message.created,
      sender: message.name ?? message.identity ?? "Teammate",
      mine: false,
      attachments: message.attachments ?? []
    }));
  }, [activeChatId, hasRealtimeData, messages]);

  const handleSendMessage = async () => {
    if (!composerValue.trim()) return;
    if (!activeChatId) {
      toast.error("Select a chat first");
      return;
    }

    if (!hasRealtimeData) {
      toast.info("Chatting is available once Mochi-OS is connected to your workspace.");
      setComposerValue("");
      return;
    }

    try {
      await sendMessage(activeChatId, composerValue.trim());
      setComposerValue("");
    } catch (sendErr) {
      const message = sendErr instanceof Error ? sendErr.message : "Failed to send message";
      toast.error(message);
    }
  };

  const toggleMemberSelection = (memberId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const handleCreateChat = async () => {
    if (!newChatName.trim() || selectedMembers.length === 0) {
      toast.error("Add a chat name and choose at least one teammate.");
      return;
    }
    if (!hasRealtimeData) {
      toast.info("Connect Mochi-OS to start real conversations.");
      setCreateDialogOpen(false);
      return;
    }
    try {
      setCreatingChat(true);
      const createdChatId = await createChat(newChatName.trim(), selectedMembers);
      if (createdChatId) {
        setActiveChatId(createdChatId);
      }
      setCreateDialogOpen(false);
    } catch (createErr) {
      const message = createErr instanceof Error ? createErr.message : "Unable to create chat";
      toast.error(message);
    } finally {
      setCreatingChat(false);
    }
  };

  const layoutHeightClass = "h-[calc(100vh-7rem)] min-h-[580px]";

  return (
    <section className={cn("w-full overflow-hidden rounded-3xl border border-border/60 bg-card shadow-xl", layoutHeightClass)}>
      <div className="flex h-full w-full flex-col lg:flex-row">
        <aside className="hidden h-full w-80 flex-col border-r border-border/60 bg-background/70 lg:flex">
          <ChatsList
            chats={normalizedChats}
            activeChatId={activeChatId}
            loading={loadingChats}
            onSelectChat={(chatId) => {
              setActiveChatId(chatId);
              setSidebarOpen(false);
            }}
            onCreateClicked={() => setCreateDialogOpen(true)}
          />
        </aside>

        <ChatWindow
          chat={activeChat}
          messages={displayedMessages}
          loadingMessages={loadingMessages}
          composerValue={composerValue}
          onComposerChange={setComposerValue}
          onSend={handleSendMessage}
          onToggleSidebar={() => setSidebarOpen(true)}
          isDemo={!hasRealtimeData}
          errorMessage={error}
        />
      </div>

      {sidebarOpen ? (
        <div className="lg:hidden">
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-80 border-r border-border/60 bg-card shadow-2xl">
            <ChatsList
              chats={normalizedChats}
              activeChatId={activeChatId}
              loading={loadingChats}
              onSelectChat={(chatId) => {
                setActiveChatId(chatId);
                setSidebarOpen(false);
              }}
              onCreateClicked={() => {
                setCreateDialogOpen(true);
              }}
            />
          </aside>
        </div>
      ) : null}
      <ChatCreateDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        loading={loadingNewChat}
        members={availableMembers}
        selectedMembers={selectedMembers}
        onToggleMember={toggleMemberSelection}
        chatName={newChatName}
        onNameChange={setNewChatName}
        submitting={creatingChat}
        onConfirm={handleCreateChat}
      />
    </section>
  );
}

function ChatsList({
  chats,
  activeChatId,
  loading,
  onSelectChat,
  onCreateClicked
}: {
  chats: ChatListItem[];
  activeChatId: string | null;
  loading: boolean;
  onSelectChat: (chatId: string) => void;
  onCreateClicked: () => void;
}) {
  const [query, setQuery] = useState("");

  const filteredChats = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return chats;
    return chats.filter(
      (chat) =>
        chat.name.toLowerCase().includes(term) ||
        chat.preview.toLowerCase().includes(term)
    );
  }, [chats, query]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <MessageCircle className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold">Chats</h2>
            <p className="text-xs text-muted-foreground">Stay in sync with your teams</p>
          </div>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="rounded-xl"
          onClick={onCreateClicked}
          aria-label="Create chat"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="px-4 py-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chats"
            className="rounded-2xl border-border/60 bg-background pl-9"
            aria-label="Search chats"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : filteredChats.length ? (
          <ul className="space-y-1">
            {filteredChats.map((chat) => {
              const isActive = chat.id === activeChatId;
              return (
                <li key={chat.id}>
                  <button
                    onClick={() => onSelectChat(chat.id)}
                    className={cn(
                      "flex w-full flex-col gap-1 rounded-2xl border border-transparent px-4 py-3 text-left transition-all",
                      isActive
                        ? "border-primary/40 bg-primary/10 shadow-sm"
                        : "hover:bg-muted/40"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-card-foreground">
                        {chat.name}
                      </span>
                      <span className="text-xs text-muted-foreground">{chat.updated}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                      <span className="line-clamp-1">{chat.preview}</span>
                      {chat.unread ? (
                        <span className="inline-flex min-w-[1.5rem] items-center justify-center rounded-full bg-primary/90 px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                          {chat.unread}
                        </span>
                      ) : null}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl bg-muted/20 p-6 text-center text-sm text-muted-foreground">
            <p>No chats match your search.</p>
            <p className="mt-1">Start a new conversation to collaborate with your team.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ChatWindow({
  chat,
  messages,
  loadingMessages,
  composerValue,
  onComposerChange,
  onSend,
  onToggleSidebar,
  isDemo,
  errorMessage
}: {
  chat: ChatListItem | null;
  messages: ChatMessageItem[];
  loadingMessages: boolean;
  composerValue: string;
  onComposerChange: (value: string) => void;
  onSend: () => void;
  onToggleSidebar: () => void;
  isDemo: boolean;
  errorMessage: string | null;
}) {
  return (
    <div className="flex flex-1 flex-col bg-background/70">
      <header className="flex items-center justify-between border-b border-border/60 px-4 py-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl lg:hidden"
            onClick={onToggleSidebar}
            aria-label="Open chat list"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold text-card-foreground">
              {chat?.name ?? "Your chats"}
            </h1>
            <p className="text-xs text-muted-foreground">
              {isDemo
                ? "Demo data shown until your workspace syncs."
                : chat
                ? "All messages are end-to-end encrypted."
                : "Choose a conversation to get started."}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="rounded-xl">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <MessageList messages={messages} loading={loadingMessages} />
        <MessageComposer
          value={composerValue}
          onChange={onComposerChange}
          onSend={onSend}
          disabled={!chat || loadingMessages}
        />
        {errorMessage ? (
          <p className="text-center text-xs text-destructive">{errorMessage}</p>
        ) : null}
      </div>
    </div>
  );
}

function MessageList({
  messages,
  loading
}: {
  messages: ChatMessageItem[];
  loading: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-border/40 bg-background/80 shadow-inner">
      <div className="flex-1 overflow-y-auto px-4 py-5 scrollbar-thin">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : messages.length ? (
          <ul className="flex flex-col gap-4">
            {messages.map((message) => (
              <li
                key={message.id}
                className={cn(
                  "flex w-full flex-col gap-2",
                  message.mine ? "items-end" : "items-start"
                )}
              >
                <div className="flex items-center gap-2">
                  {!message.mine ? (
                    <Avatar fallback={message.sender.slice(0, 2).toUpperCase()} className="h-8 w-8" />
                  ) : null}
                  <span className="text-xs text-muted-foreground">{message.sender}</span>
                </div>
                <div
                  className={cn(
                    "max-w-[75%] rounded-3xl px-4 py-3 text-sm shadow-sm",
                    message.mine
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/40 text-card-foreground"
                  )}
                >
                  {message.body ? (
                    message.body
                  ) : (
                    <span className="text-muted-foreground">Attachment</span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {message.createdAt}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <p>No messages yet.</p>
            <p>Say hello and start the conversation.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function MessageComposer({
  value,
  onChange,
  onSend,
  disabled
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled: boolean;
}) {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    onSend();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-background/80 p-3 shadow-sm"
    >
      <Textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Type your message..."
        rows={2}
        className="min-h-[72px] resize-none border-none bg-transparent px-0 text-sm focus-visible:ring-0"
      />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Button type="button" variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
            <Smile className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
            <Paperclip className="h-4 w-4" />
          </Button>
        </div>
        <Button type="submit" disabled={disabled || !value.trim()} className="rounded-full px-6">
          <Send className="mr-2 h-4 w-4" />
          Send
        </Button>
      </div>
    </form>
  );
}

function ChatCreateDialog({
  open,
  onOpenChange,
  loading,
  members,
  selectedMembers,
  onToggleMember,
  chatName,
  onNameChange,
  submitting,
  onConfirm
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading: boolean;
  members: NewChatMember[];
  selectedMembers: string[];
  onToggleMember: (id: string) => void;
  chatName: string;
  onNameChange: (value: string) => void;
  submitting: boolean;
  onConfirm: () => void;
}) {
  const disableConfirm =
    submitting || !chatName.trim() || selectedMembers.length === 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Start a new conversation</DialogTitle>
          <DialogDescription>
            Choose teammates to chat with and give this conversation a name. You can
            add more members later.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Conversation name
            </label>
            <Input
              value={chatName}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder="Design sync"
            />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                Select participants
              </p>
              <span className="text-xs text-muted-foreground">
                {selectedMembers.length} selected
              </span>
            </div>
            <div className="max-h-60 space-y-2 overflow-y-auto rounded-2xl border border-border/60 bg-muted/10 p-3 scrollbar-thin">
              {loading ? (
                <div className="flex items-center justify-center py-6 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : members.length ? (
                members.map((member) => {
                  const checked = selectedMembers.includes(member.id);
                  return (
                    <label
                      key={member.id}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-2xl border border-transparent bg-background px-3 py-2 text-sm transition hover:border-primary/40 hover:bg-primary/5",
                        checked ? "border-primary/50 bg-primary/10" : ""
                      )}
                    >
                      <div>
                        <p className="font-medium text-card-foreground">{member.name}</p>
                        {member.email ? (
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                        ) : null}
                      </div>
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-border text-primary focus:outline-none focus:ring-2 focus:ring-ring"
                        checked={checked}
                        onChange={() => onToggleMember(member.id)}
                      />
                    </label>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 py-6 text-center text-sm text-muted-foreground">
                  <p>No teammates available yet.</p>
                  <p>Send friend invites to start group chats.</p>
                </div>
              )}
            </div>
          </div>
        </div>
        <DialogFooter className="pt-2">
          <Button
            variant="secondary"
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-full px-5"
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="rounded-full px-6"
            onClick={onConfirm}
            disabled={disableConfirm}
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </span>
            ) : (
              "Create chat"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
