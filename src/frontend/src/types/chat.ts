export interface ChatMessage {
  id: string;
  sender: string;
  content: string;
  timestamp: number;
}

export interface User {
  username: string;
}
