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
    <div className={styles.controls} aria-busy={busy}>
      <button
        type="button"
        className={styles.upvote}
        onClick={() => send("POST")}
        disabled={busy}
        aria-label="Upvote"
        title="Upvote"
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
          <path d="M3.5 10l4.5-4.5 4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <span className={styles.votes} aria-label={`${votes} votes`}>
        {votes}
      </span>
      <button
        type="button"
        className={styles.remove}
        onClick={() => send("DELETE")}
        disabled={busy}
        aria-label="Remove my vote"
        title="Remove my vote"
      >
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
          <path d="M3.5 6l4.5 4.5 4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
