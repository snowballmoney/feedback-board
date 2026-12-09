import Link from "next/link";
import { NewRequestForm } from "./components/NewRequestForm";
import { VoteControls } from "./components/VoteControls";
import { getStore } from "@/lib/store";
import { REQUEST_STATUSES } from "@/lib/store/types";
import styles from "./page.module.css";

// Always render on request: the list comes from the store, never from build time.
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const { status } = await searchParams;
  const selectedStatus = REQUEST_STATUSES.find((choice) => choice === status) ?? "All";
  const allRequests = await getStore().list();
  const requests = selectedStatus === "All"
    ? allRequests
    : allRequests.filter((request) => request.status === selectedStatus);

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>Feedback board</span>
        <h1 className={styles.title}>What should we build next?</h1>
        <p className={styles.subtitle}>
          Suggest a feature, then vote for the ideas you care about most.
        </p>
      </header>

      <NewRequestForm />

      <h2 className={styles.sectionTitle}>
        Requests
        <span className={styles.count}>
          {requests.length} {requests.length === 1 ? "idea" : "ideas"}
        </span>
      </h2>

      <nav className={styles.filters} aria-label="Filter requests by status">
        {(["All", ...REQUEST_STATUSES] as const).map((choice) => (
          <Link
            key={choice}
            href={choice === "All" ? "/" : `?status=${choice}`}
            aria-current={choice === selectedStatus ? "true" : undefined}
          >
            {choice}
          </Link>
        ))}
      </nav>

      {requests.length === 0 ? (
        <p className={styles.empty}>
          {selectedStatus === "All"
            ? "No requests yet. Be the first to add one."
            : "No requests match this status."}
        </p>
      ) : (
        <ul className={styles.list}>
          {requests.map((request) => (
            <li key={request.id} className={styles.item}>
              <VoteControls id={request.id} votes={request.votes} />
              <div className={styles.itemBody}>
                <h3 className={styles.itemTitle}>{request.title}</h3>
                <p className={styles.status}>{request.status}</p>
                {request.description && (
                  <p className={styles.itemDescription}>{request.description}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
