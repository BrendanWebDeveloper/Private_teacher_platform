import "server-only";
import { AccessToken } from "livekit-server-sdk";

/**
 * LiveKit settings come from the environment:
 *   LIVEKIT_URL         wss://<project>.livekit.cloud, or ws://localhost:7880 locally
 *   LIVEKIT_API_KEY
 *   LIVEKIT_API_SECRET
 */
function config() {
  const url = process.env.LIVEKIT_URL;
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  return url && apiKey && apiSecret ? { url, apiKey, apiSecret } : null;
}

export function isVideoConfigured(): boolean {
  return config() !== null;
}

/** One private room per lesson. */
export function roomNameFor(bookingId: string): string {
  return `lesson-${bookingId}`;
}

/**
 * A short-lived token that lets one participant join one lesson's room.
 * It expires when the classroom closes, so it can't be reused later.
 */
export async function createClassroomToken(params: {
  bookingId: string;
  user: { id: string; name: string; role: "student" | "teacher" };
  closesAt: Date;
}): Promise<{ token: string; serverUrl: string }> {
  const cfg = config();
  if (!cfg) throw new Error("LiveKit is not configured");

  const ttlSeconds = Math.max(60, Math.ceil((params.closesAt.getTime() - Date.now()) / 1000));
  const at = new AccessToken(cfg.apiKey, cfg.apiSecret, {
    identity: params.user.id,
    name: params.user.name,
    ttl: ttlSeconds,
    metadata: JSON.stringify({ role: params.user.role }),
  });
  at.addGrant({
    room: roomNameFor(params.bookingId),
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    // The teacher can moderate (e.g. mute or remove participants).
    roomAdmin: params.user.role === "teacher",
  });
  return { token: await at.toJwt(), serverUrl: cfg.url };
}
