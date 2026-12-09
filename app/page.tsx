import { NewRequestForm } from "./components/NewRequestForm";
import { VoteControls } from "./components/VoteControls";
import { getStore } from "@/lib/store";
import styles from "./page.module.css";

// Always render on request: the list comes from the store, never from build time.
export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
}

export default async function Home() {
  const requests = await getStore().list();
  const totalVotes = requests.reduce((sum, request) => sum + request.votes, 0);

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>What should we build next?</h1>
          <p className={styles.subtitle}>
            Suggest a feature, then vote for the ideas you care about most.
          </p>
        </div>
        <dl className={styles.stats}>
          <div className={styles.stat}>
            <dt>Requests</dt>
            <dd>{requests.length}</dd>
          </div>
          <div className={styles.stat}>
            <dt>Total votes</dt>
            <dd>{totalVotes}</dd>
          </div>
        </dl>
      </header>

      <div className={styles.layout}>
        <section className={styles.listColumn} aria-labelledby="requests-heading">
          <h2 id="requests-heading" className={styles.sectionTitle}>
            Requests
            <span className={styles.count}>
              {requests.length} {requests.length === 1 ? "idea" : "ideas"} · most voted first
            </span>
          </h2>

          {requests.length === 0 ? (
            <div className={styles.empty}>
              <svg className={styles.emptyArt} viewBox="0 0 120 96" width="120" height="96" aria-hidden="true">
                <rect x="14" y="18" width="92" height="64" rx="12" fill="var(--accent-soft)" />
                <rect x="28" y="34" width="44" height="7" rx="3.5" fill="var(--accent-border)" />
                <rect x="28" y="49" width="64" height="6" rx="3" fill="var(--accent-border)" opacity="0.6" />
                <rect x="28" y="61" width="36" height="6" rx="3" fill="var(--accent-border)" opacity="0.6" />
                <circle cx="94" cy="22" r="14" fill="var(--accent)" />
                <path d="M88 24l6-6 6 6M94 18.5v10" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className={styles.emptyTitle}>No requests yet</p>
              <p className={styles.emptyText}>Be the first to add one using the form.</p>
            </div>
          ) : (
            <ul className={styles.list}>
              {requests.map((request, index) => (
                <li key={request.id} className={styles.item}>
                  <VoteControls id={request.id} votes={request.votes} />
                  <div className={styles.itemBody}>
                    <h3 className={styles.itemTitle}>
                      {request.title}
                      {index === 0 && request.votes > 0 && <span className={styles.badge}>Top</span>}
                    </h3>
                    {request.description && (
                      <p className={styles.itemDescription}>{request.description}</p>
                    )}
                    <p className={styles.meta}>
                      <span className={styles.metaId}>#{request.id}</span>
                      {formatDate(request.createdAt) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <time dateTime={request.createdAt}>{formatDate(request.createdAt)}</time>
                        </>
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className={styles.sidebar} aria-label="Suggest a feature">
          <NewRequestForm />
        </aside>
      </div>
    </main>
  );
}
