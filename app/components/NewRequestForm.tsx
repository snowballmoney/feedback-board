"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DESCRIPTION_MAX, TITLE_MAX, TITLE_MIN } from "@/lib/validation";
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
      <div className={styles.heading}>
        <h2 className={styles.formTitle}>Suggest a feature</h2>
        <p className={styles.formSubtitle}>Share an idea. Others can vote it up.</p>
      </div>

      <div className={styles.field}>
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
          aria-describedby="title-help"
          required
        />
        <p id="title-help" className={styles.help}>
          <span>
            {TITLE_MIN}–{TITLE_MAX} characters
          </span>
          <span className={styles.counter}>
            {title.length}/{TITLE_MAX}
          </span>
        </p>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="description">
          Description <span className={styles.optional}>(optional)</span>
        </label>
        <textarea
          id="description"
          className={styles.textarea}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={DESCRIPTION_MAX}
          rows={4}
          placeholder="Why would this help?"
          aria-describedby="description-help"
        />
        <p id="description-help" className={styles.help}>
          <span>Up to {DESCRIPTION_MAX} characters</span>
          <span className={styles.counter}>
            {description.length}/{DESCRIPTION_MAX}
          </span>
        </p>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <button className={styles.submit} type="submit" disabled={submitting}>
        {submitting ? "Adding…" : "Add request"}
      </button>
    </form>
  );
}
