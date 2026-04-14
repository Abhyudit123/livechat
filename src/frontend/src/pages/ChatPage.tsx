import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { LogOut, MessageSquare, Send, Users, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useIsMobile } from "../hooks/use-mobile";
import { useChat } from "../hooks/useChat";
import type { ChatMessage } from "../types/chat";

const SESSION_KEY = "chat_username";

function formatTime(ts: number): string {
  // ts may be nanoseconds (IC) or milliseconds — normalise
  const ms = ts > 1e13 ? ts / 1_000_000 : ts;
  return new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Message Bubble ────────────────────────────────────────────────────────────
interface MessageBubbleProps {
  message: ChatMessage;
  isMine: boolean;
}

function MessageBubble({ message, isMine }: MessageBubbleProps) {
  return (
    <div
      data-ocid="message-row"
      className={`flex flex-col gap-1 ${isMine ? "items-end" : "items-start"}`}
    >
      <div className="flex items-baseline gap-2">
        <span className="text-sm font-semibold text-foreground font-display">
          {message.sender}
        </span>
        <span className="message-timestamp">
          {formatTime(message.timestamp)}
        </span>
      </div>
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
          isMine
            ? "bg-primary text-primary-foreground rounded-tr-sm"
            : "bg-card border border-border text-foreground rounded-tl-sm"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}

// ─── Online Sidebar ─────────────────────────────────────────────────────────────
interface OnlineSidebarProps {
  users: string[];
  count: number;
  currentUser: string;
  onClose?: () => void;
  isMobilePanel?: boolean;
}

function OnlineSidebar({
  users,
  count,
  currentUser,
  onClose,
  isMobilePanel,
}: OnlineSidebarProps) {
  return (
    <div className="flex flex-col h-full bg-card border-l border-border">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="font-display font-semibold text-sm text-foreground">
            Online Users
          </span>
          <Badge
            data-ocid="online-count-badge"
            variant="secondary"
            className="text-xs font-mono px-1.5 py-0 min-w-[1.5rem] text-center"
          >
            {count}
          </Badge>
        </div>
        {isMobilePanel && onClose && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close sidebar"
            className="w-7 h-7"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1">
        <ul
          className="p-2 space-y-0.5"
          aria-label="Online users"
          data-ocid="online-users-list"
        >
          {users.map((user) => {
            const isYou = user === currentUser;
            return (
              <li
                key={user}
                data-ocid="online-user-row"
                className={`flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm transition-colors ${
                  isYou ? "bg-accent/10" : "hover:bg-muted/50"
                }`}
              >
                <span
                  className="presence-dot bg-accent flex-shrink-0"
                  aria-label="Online"
                />
                <span
                  className={`truncate min-w-0 font-body ${
                    isYou ? "text-accent font-semibold" : "text-foreground"
                  }`}
                >
                  {user}
                  {isYou && (
                    <span className="ml-1 text-xs text-muted-foreground font-normal">
                      (You)
                    </span>
                  )}
                </span>
              </li>
            );
          })}
          {users.length === 0 && (
            <li className="px-2 py-3 text-xs text-muted-foreground text-center">
              No users online
            </li>
          )}
        </ul>
      </ScrollArea>
    </div>
  );
}

// ─── Chat Page ──────────────────────────────────────────────────────────────────
export default function ChatPage() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { messages, onlineUsers, onlineCount, sendMessage, leave } = useChat();

  const storedUsername = sessionStorage.getItem(SESSION_KEY);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Redirect if no session
  useEffect(() => {
    if (!storedUsername) void navigate({ to: "/" });
  }, [storedUsername, navigate]);

  const username = storedUsername ?? "";
  const isLoadingMessages = !isLoaded;

  // Mark loaded after first fetch with messages (or confirmed empty)
  useEffect(() => {
    if (!isLoaded && messages !== undefined) {
      setIsLoaded(true);
    }
  }, [messages, isLoaded]);

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleSend() {
    const trimmed = inputValue.trim();
    if (!trimmed || isSending) return;
    setIsSending(true);
    setInputValue("");
    await sendMessage(trimmed);
    setIsSending(false);
    setTimeout(scrollToBottom, 80);
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  }

  async function handleLeave() {
    await leave();
    void navigate({ to: "/" });
  }

  if (!storedUsername) return null;

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* ── Header ── */}
      <header className="flex items-center justify-between px-4 md:px-6 py-3 bg-card border-b border-border shadow-sm flex-shrink-0 z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-primary-foreground" />
          </div>
          <h1 className="font-display font-bold text-lg text-foreground tracking-tight">
            ChatFlow
          </h1>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          {/* Mobile sidebar toggle */}
          {isMobile && (
            <Button
              variant="ghost"
              size="sm"
              data-ocid="sidebar-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              className="gap-1.5 text-muted-foreground"
              aria-label="Show online users"
            >
              <Users className="w-4 h-4" />
              <span className="text-xs font-mono">{onlineCount}</span>
            </Button>
          )}

          <span className="user-badge hidden sm:inline-flex items-center">
            {username}
          </span>

          <Button
            variant="outline"
            size="sm"
            data-ocid="leave-btn"
            onClick={() => void handleLeave()}
            className="gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Leave</span>
          </Button>
        </div>
      </header>

      {/* ── Body: messages + sidebar ── */}
      <div className="flex flex-1 min-h-0 relative">
        {/* Messages area */}
        <main className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <ScrollArea className="flex-1 px-4 md:px-8 py-4">
            {isLoadingMessages ? (
              <div className="space-y-6">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`flex flex-col gap-1.5 ${i % 2 === 1 ? "items-end" : "items-start"}`}
                  >
                    <div className="flex gap-2 items-center">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                    <Skeleton
                      className={`h-10 rounded-2xl ${i % 2 === 1 ? "w-48" : "w-56"}`}
                    />
                  </div>
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div
                data-ocid="empty-state"
                className="flex flex-col items-center justify-center h-full py-16 gap-3 text-muted-foreground"
              >
                <MessageSquare className="w-10 h-10 opacity-30" />
                <p className="text-sm font-body">
                  No messages yet. Start the conversation!
                </p>
              </div>
            ) : (
              <div className="space-y-4" data-ocid="message-list">
                {messages.map((msg: ChatMessage) => (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    isMine={msg.sender === username}
                  />
                ))}
                <div
                  ref={messagesEndRef}
                  id="messages-end"
                  aria-hidden="true"
                />
              </div>
            )}
          </ScrollArea>

          {/* Input bar */}
          <div className="flex-shrink-0 border-t border-border bg-card px-4 md:px-6 py-3">
            <div className="flex items-center gap-2 max-w-3xl mx-auto">
              <input
                ref={inputRef}
                data-ocid="message-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message…"
                disabled={isSending}
                maxLength={500}
                autoComplete="off"
                className="flex-1 min-w-0 bg-input border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
                aria-label="Message input"
              />
              <Button
                data-ocid="send-btn"
                onClick={() => void handleSend()}
                disabled={!inputValue.trim() || isSending}
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-5 rounded-xl transition-smooth flex-shrink-0"
              >
                <Send className="w-4 h-4 mr-1.5" />
                Send
              </Button>
            </div>
          </div>
        </main>

        {/* ── Desktop sidebar ── */}
        {!isMobile && (
          <aside className="w-64 flex-shrink-0 hidden md:flex flex-col border-l border-border">
            <OnlineSidebar
              users={onlineUsers}
              count={onlineCount}
              currentUser={username}
            />
          </aside>
        )}

        {/* ── Mobile sidebar overlay ── */}
        {isMobile && sidebarOpen && (
          <>
            <div
              className="absolute inset-0 bg-foreground/20 z-20 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
              onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside
              className="absolute right-0 top-0 bottom-0 w-64 z-30 flex flex-col"
              aria-label="Online users panel"
            >
              <OnlineSidebar
                users={onlineUsers}
                count={onlineCount}
                currentUser={username}
                onClose={() => setSidebarOpen(false)}
                isMobilePanel
              />
            </aside>
          </>
        )}
      </div>

      {/* ── Footer ── */}
      <footer className="flex-shrink-0 border-t border-border bg-muted/40 py-2 px-4 text-center">
        <p className="text-xs text-muted-foreground font-body">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
