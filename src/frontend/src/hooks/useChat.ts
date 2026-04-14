import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage } from "../types/chat";
import { useBackend } from "./useBackend";

const SESSION_KEY = "chat_username";

export function useChat() {
  const { backend, isReady } = useBackend();
  const [username, setUsernameState] = useState<string | null>(() =>
    sessionStorage.getItem(SESSION_KEY),
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!backend) return;
    try {
      const raw = await backend.getMessages();
      const mapped: ChatMessage[] = raw.map((m) => ({
        id: String(m.id),
        sender: m.username,
        content: m.text,
        timestamp: Number(m.timestamp),
      }));
      setMessages(mapped);
    } catch {
      // silently ignore polling errors
    }
  }, [backend]);

  const fetchOnlineUsers = useCallback(async () => {
    if (!backend) return;
    try {
      const res = await backend.getOnlineUsers();
      setOnlineUsers(res.users);
      setOnlineCount(Number(res.count));
    } catch {
      // silently ignore polling errors
    }
  }, [backend]);

  const startPolling = useCallback((fetch: () => void) => {
    if (pollingRef.current) return;
    pollingRef.current = setInterval(fetch, 1500);
  }, []);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (pingRef.current) {
      clearInterval(pingRef.current);
      pingRef.current = null;
    }
  }, []);

  const startPing = useCallback(
    (name: string) => {
      if (pingRef.current || !backend) return;
      pingRef.current = setInterval(() => {
        void backend.ping(name);
      }, 10000);
    },
    [backend],
  );

  const join = useCallback(
    async (name: string) => {
      if (!backend || !isReady) return false;
      setIsJoining(true);
      setJoinError(null);
      try {
        const trimmed = name.trim();
        if (!trimmed) {
          setJoinError("Username cannot be empty.");
          return false;
        }
        const success = await backend.join(trimmed);
        if (!success) {
          setJoinError("Username is already taken. Please choose another.");
          return false;
        }
        sessionStorage.setItem(SESSION_KEY, trimmed);
        setUsernameState(trimmed);
        await fetchMessages();
        await fetchOnlineUsers();
        startPolling(() => {
          void fetchMessages();
          void fetchOnlineUsers();
        });
        startPing(trimmed);
        return true;
      } catch {
        setJoinError("Failed to join. Please try again.");
        return false;
      } finally {
        setIsJoining(false);
      }
    },
    [
      backend,
      isReady,
      fetchMessages,
      fetchOnlineUsers,
      startPolling,
      startPing,
    ],
  );

  const leave = useCallback(async () => {
    const name = sessionStorage.getItem(SESSION_KEY);
    stopPolling();
    if (backend && name) {
      try {
        await backend.leave(name);
      } catch {
        // ignore
      }
    }
    sessionStorage.removeItem(SESSION_KEY);
    setUsernameState(null);
    setMessages([]);
    setOnlineUsers([]);
    setOnlineCount(0);
  }, [backend, stopPolling]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!backend || !username || !content.trim()) return false;
      try {
        return await backend.sendMessage(username, content.trim());
      } catch {
        return false;
      }
    },
    [backend, username],
  );

  // Resume polling if username already exists in sessionStorage
  useEffect(() => {
    if (!isReady || !username) return;
    void fetchMessages();
    void fetchOnlineUsers();
    startPolling(() => {
      void fetchMessages();
      void fetchOnlineUsers();
    });
    startPing(username);
    return stopPolling;
  }, [
    isReady,
    username,
    fetchMessages,
    fetchOnlineUsers,
    startPolling,
    startPing,
    stopPolling,
  ]);

  return {
    username,
    messages,
    onlineUsers,
    onlineCount,
    isJoining,
    joinError,
    join,
    leave,
    sendMessage,
  };
}
