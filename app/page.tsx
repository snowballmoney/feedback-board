import { NewRequestForm } from "./components/NewRequestForm";
import { VoteControls } from "./components/VoteControls";
import { getStore } from "@/lib/store";
import styles from "./page.module.css";

// Always render on request: the list comes from the store, never from build time.
export const dynamic = "force-dynamic";

export default async function Home() {
  const requests = await getStore().list();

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

      {requests.length === 0 ? (
        <p className={styles.empty}>No requests yet. Be the first to add one.</p>
      ) : (
        <ul className={styles.list}>
          {requests.map((request) => (
            <li key={request.id} className={styles.item}>
              <VoteControls id={request.id} votes={request.votes} />
              <div className={styles.itemBody}>
                <h3 className={styles.itemTitle}>{request.title}</h3>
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
