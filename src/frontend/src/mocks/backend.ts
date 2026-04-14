import type { backendInterface } from "../backend";

export const mockBackend: backendInterface = {
  getMessages: async () => [
    {
      id: BigInt(1),
      username: "alex123",
      text: "Hey everyone! Welcome to ChatFlow 👋",
      timestamp: BigInt(Date.now() * 1_000_000 - 5 * 60 * 1_000_000_000),
    },
    {
      id: BigInt(2),
      username: "sara_dev",
      text: "This looks great! Love the clean design.",
      timestamp: BigInt(Date.now() * 1_000_000 - 3 * 60 * 1_000_000_000),
    },
    {
      id: BigInt(3),
      username: "alex123",
      text: "Thanks! Built on the Internet Computer — instant and decentralized.",
      timestamp: BigInt(Date.now() * 1_000_000 - 2 * 60 * 1_000_000_000),
    },
    {
      id: BigInt(4),
      username: "mike_ux",
      text: "The teal accent on the send button is a nice touch.",
      timestamp: BigInt(Date.now() * 1_000_000 - 60 * 1_000_000_000),
    },
  ],
  getOnlineUsers: async () => ({
    count: BigInt(3),
    users: ["alex123", "sara_dev", "mike_ux"],
  }),
  join: async (_username: string) => true,
  leave: async (_username: string) => undefined,
  ping: async (_username: string) => true,
  sendMessage: async (_username: string, _text: string) => true,
};
