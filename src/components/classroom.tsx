"use client";

import "@livekit/components-styles";
import { LiveKitRoom, PreJoin, VideoConference, type LocalUserChoices } from "@livekit/components-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { joinClassroom } from "@/app/actions/classroom";
import { Notice } from "./ui";

type Connection = { token: string; serverUrl: string; choices: LocalUserChoices };

export function Classroom({ bookingId, userName }: { bookingId: string; userName: string }) {
  const router = useRouter();
  const [connection, setConnection] = useState<Connection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleJoin(choices: LocalUserChoices) {
    setError(null);
    startTransition(async () => {
      const result = await joinClassroom(bookingId);
      if (result.ok) {
        setConnection({ token: result.token, serverUrl: result.serverUrl, choices });
      } else {
        setError(result.message);
      }
    });
  }

  if (!connection) {
    return (
      <div className="space-y-4">
        {error && <Notice tone="error">{error}</Notice>}
        <div data-lk-theme="default" className="classroom-prejoin overflow-hidden rounded-2xl bg-brand-900 p-4 sm:p-6">
          <PreJoin
            defaults={{ username: userName, videoEnabled: true, audioEnabled: true }}
            onSubmit={handleJoin}
            onError={(e) => setError(`We couldn't use your camera or microphone: ${e.message}`)}
            joinLabel={pending ? "Joining…" : "Join class"}
            micLabel="Microphone"
            camLabel="Camera"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black" data-lk-theme="default">
      <LiveKitRoom
        serverUrl={connection.serverUrl}
        token={connection.token}
        connect
        video={
          connection.choices.videoEnabled ? { deviceId: connection.choices.videoDeviceId } : false
        }
        audio={
          connection.choices.audioEnabled ? { deviceId: connection.choices.audioDeviceId } : false
        }
        onDisconnected={() => router.push("/dashboard")}
        onError={(e) => setError(e.message)}
        style={{ height: "100dvh" }}
      >
        <VideoConference />
      </LiveKitRoom>
    </div>
  );
}
