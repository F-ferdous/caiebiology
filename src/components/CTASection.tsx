"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useHomeSection } from "@/lib/homeContentStore";
import styles from "./CTASection.module.css";

const stackCards = [
  { className: styles.stackCardA, icon: "ti-certificate" },
  { className: styles.stackCardB, icon: "ti-users" },
  { className: styles.stackCardC, icon: "ti-star" },
];

export default function CTASection() {
  const content = useHomeSection("cta");
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { el.classList.add(styles.visible); obs.disconnect(); }
    }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref} className={styles.section} id="start" aria-labelledby="cta-headline">
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />

      <div className={`container ${styles.inner}`}>
        {/* Short copy */}
        <div className={styles.content}>
          <span className="section-label" style={{ color: "var(--red-200)" }}>{content.label}</span>
          <h2 id="cta-headline" className={styles.headline}>
            {content.title}<br />
            <span className={styles.accent}>{content.titleAccent}</span>
          </h2>
          <div className={styles.actions}>
            <Link href="/signup" className="btn btn-primary btn-lg" id="cta-student">
              <i className="ti ti-books" aria-hidden="true" />
              {content.cta}
            </Link>
          </div>
          {content.footnote && (
            <p className={styles.footnote}>
              <i className="ti ti-shield-check" aria-hidden="true" />
              {content.footnote}
            </p>
          )}
        </div>

        {/* Visual: 3-card stack */}
        <div className={styles.cardStack} aria-hidden="true">
          {content.stats.map((stat, i) => (
            <div key={i} className={`${styles.stackCard} ${stackCards[i].className}`}>
              <i className={`ti ${stackCards[i].icon}`} />
              <div>
                <p className={styles.stackVal}>{stat.value}</p>
                <p className={styles.stackLabel}>{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
