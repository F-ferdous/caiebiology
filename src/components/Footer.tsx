"use client";

import Link from "next/link";
import { useHomeSection } from "@/lib/homeContentStore";
import styles from "./Footer.module.css";

// Badge icons, by position
const badgeIcons = ["ti-certificate", "ti-shield-check"];

export default function Footer() {
  const content = useHomeSection("footer");
  return (
    <footer className={styles.footer} id="footer" role="contentinfo">
      <div className={`container ${styles.inner}`}>
        {/* Brand + tagline */}
        <div className={styles.brand}>
          <a href="/" className={styles.logo} aria-label="CAIE-BIOLOGY home">
            <div className={styles.logoBox} aria-hidden="true">
              <i className="ti ti-dna" />
            </div>
            <span className={styles.logoText}>
              <span className={styles.logoBio}>CAIE-</span>
              <span className={styles.logoEdu}>BIOLOGY</span>
            </span>
          </a>
          <p className={styles.tagline}>
            {content.tagline}
          </p>
          <div className={styles.social}>
            {content.social.map((s, i) => (
              <a key={i} href={s.href} className={styles.socialLink} aria-label={s.label}>
                <i className={`ti ${s.icon}`} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        {/* Links */}
        <nav className={styles.links} aria-label="Footer navigation">
          <div>
            <h3 className={styles.groupTitle}>Platform</h3>
            <ul role="list">
              {[
                { label: "Home", href: "/" },
                { label: "Features", href: "/features" },
                { label: "Batches", href: "/batches" },
                { label: "AI Tutor", href: "/#ai" },
              ].map((l) => (
                <li key={l.label}><Link href={l.href} className={styles.link}>{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={styles.groupTitle}>Account</h3>
            <ul role="list">
              <li><Link href="/login" className={styles.link}>Sign In</Link></li>
              <li><Link href="/signup" className={styles.link}>Create Account</Link></li>
            </ul>
          </div>
          <div>
            <h3 className={styles.groupTitle}>Company</h3>
            <ul role="list">
              {content.companyLinks.map((l, i) => (
                <li key={i}><a href={l.href} className={styles.link}>{l.label}</a></li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      {/* Bottom bar — from design system reference */}
      <div className={`container ${styles.bottom}`}>
        {/* The year is baked in at build time and may differ on the client */}
        <p className={styles.copyright} suppressHydrationWarning>© {new Date().getFullYear()} CAIE-BIOLOGY. All rights reserved.</p>
        <div className={styles.certBadges}>
          {content.badges.map((b, i) => (
            <span key={i} className={styles.certBadge}>
              <i className={`ti ${badgeIcons[i % badgeIcons.length]}`} aria-hidden="true" />{b}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
