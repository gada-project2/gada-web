/**
 * Real-time transport — STUB.
 *
 * The REST spec does NOT document a WebSocket auth handshake, and there is no
 * REST endpoint to send a chat message. So real-time messaging is not wired yet:
 * chat is currently read-only history fetched over REST and refreshed by light
 * polling (see ChatThread + src/lib/api/chat.ts).
 *
 * TODO(backend): once the socket auth scheme is confirmed (token query param?
 * cookie upgrade? subprotocol?), implement connect()/subscribe()/send() here and
 * have ChatThread prefer this transport over polling. Keep ALL socket concerns
 * behind this module so the rest of the app doesn't change.
 */
import type { ChatMessage } from "@/lib/api/types";

export type RealtimeStatus = "disabled" | "connecting" | "open" | "closed";

export type RealtimeChannel =
  | { kind: "circle"; id: string }
  | { kind: "gadaring"; id: string }
  | { kind: "dm"; userId: string };

export type RealtimeClient = {
  status: RealtimeStatus;
  /** Subscribe to new messages on a channel. Returns an unsubscribe fn. */
  subscribe: (channel: RealtimeChannel, onMessage: (m: ChatMessage) => void) => () => void;
  /** Send a message. Not available until the socket is implemented. */
  send: (channel: RealtimeChannel, content: string) => Promise<void>;
  close: () => void;
};

/** Whether real-time is available. Always false until the socket is implemented. */
export const realtimeEnabled = false;

/**
 * Returns a no-op client. Callers should fall back to polling while
 * `realtimeEnabled` is false.
 */
export function connect(): RealtimeClient {
  return {
    status: "disabled",
    subscribe: () => () => {},
    send: async () => {
      throw new Error("Real-time messaging is not available yet (socket auth pending backend).");
    },
    close: () => {},
  };
}
