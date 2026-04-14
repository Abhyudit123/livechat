import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Message {
    id: bigint;
    username: string;
    text: string;
    timestamp: bigint;
}
export interface OnlineUsersResponse {
    count: bigint;
    users: Array<string>;
}
export interface backendInterface {
    getMessages(): Promise<Array<Message>>;
    getOnlineUsers(): Promise<OnlineUsersResponse>;
    join(username: string): Promise<boolean>;
    leave(username: string): Promise<void>;
    ping(username: string): Promise<boolean>;
    sendMessage(username: string, text: string): Promise<boolean>;
}
