"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DESCRIPTION_MAX, TITLE_MAX } from "@/lib/validation";
import styles from "./NewRequestForm.module.css";

export function NewRequestForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });
      const body = (await response.json()) as { error: string | null };
      if (!response.ok) {
        setError(body.error ?? "Something went wrong.");
        return;
      }
      setTitle("");
      setDescription("");
      router.refresh();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor="title">
        Feature title
      </label>
      <input
        id="title"
        className={styles.input}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={TITLE_MAX}
        placeholder="e.g. Export to PDF"
        required
      />
      <label className={styles.label} htmlFor="description">
        Description <span className={styles.optional}>(optional)</span>
      </label>
      <textarea
        id="description"
        className={styles.textarea}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        maxLength={DESCRIPTION_MAX}
        rows={3}
        placeholder="Why would this help?"
      />
      <div className={styles.actions}>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <button className={styles.submit} type="submit" disabled={submitting}>
          {submitting ? "Adding…" : "Add request"}
        </button>
      </div>
    </form>
  );
}
