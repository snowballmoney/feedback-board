"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./VoteControls.module.css";

type Props = { id: number; votes: number };

export function VoteControls({ id, votes }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function send(method: "POST" | "DELETE") {
    setBusy(true);
    try {
      const response = await fetch(`/api/requests/${id}/vote`, { method });
      if (response.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.controls}>
      <button
        type="button"
        className={styles.button}
        onClick={() => send("POST")}
        disabled={busy}
        aria-label="Upvote"
        title="Upvote"
      >
        ▲
      </button>
      <span className={styles.votes} aria-label={`${votes} votes`}>
        {votes}
      </span>
      <button
        type="button"
        className={styles.button}
        onClick={() => send("DELETE")}
        disabled={busy || votes === 0}
        aria-label="Remove my vote"
        title="Remove my vote"
      >
        ▼
      </button>
    </div>
  );
}
