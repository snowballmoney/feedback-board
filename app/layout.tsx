import type { Metadata } from "next";
import "./globals.css";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: "Feedback Board",
  description: "Post feature requests and vote on the ones you want most.",
};

function LogoMark() {
  return (
    <svg className={styles.logo} viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path
        d="M10 15.5l6-6 6 6M16 10v12.5"
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className={styles.topbar}>
          <div className={styles.topbarInner}>
            <div className={styles.brand}>
              <LogoMark />
              <span className={styles.brandName}>Feedback Board</span>
              <span className={styles.divider} aria-hidden="true" />
              <span className={styles.workspace}>Product roadmap</span>
            </div>
            <span className={styles.status}>
              <span className={styles.statusDot} aria-hidden="true" />
              Public board
            </span>
          </div>
        </header>
        {children}
        <footer className={styles.footer}>
          <div className={styles.footerInner}>Feedback Board · Every vote helps decide what we build next.</div>
        </footer>
      </body>
    </html>
  );
}
