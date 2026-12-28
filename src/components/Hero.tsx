"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useHomeSection } from "@/lib/homeContentStore";
import styles from "./Hero.module.css";
import SectionImage from "./SectionImage";
import BioIllustration from "@/components/BioIllustration";

/** Short headlines stay on one line; longer ones must wrap to fit a phone. */
const lineStyle = (text: string) => (text.length <= 18 ? { whiteSpace: "nowrap" as const } : undefined);

export default function Hero() {
  const content = useHomeSection("hero");
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = headlineRef.current;
    if (!el) return;
    const words = el.querySelectorAll<HTMLElement>("[data-word]");
    words.forEach((word, i) => {
      word.style.transitionDelay = `${i * 90}ms`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        word.classList.add(styles.wordVisible);
      }));
    });
  }, []);

  return (
    <section className={styles.hero} id="home" aria-labelledby="hero-headline">
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />

      {/* Decorative rings — matching design system inspiration */}
      <div className={styles.ring1} aria-hidden="true" />
      <div className={styles.ring2} aria-hidden="true" />

      <div className={`container ${styles.inner}`}>
        {/* Left: headline + CTAs */}
        <div className={styles.left}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>
              <span style={{ color: "var(--theme-dark-text)" }}>{content.eyebrowLead} </span>
              {content.eyebrowAccent}
            </span>
          </div>

          <h1 id="hero-headline" className={styles.headline} ref={headlineRef}>
            <span data-word className={styles.word} style={lineStyle(content.headline)}>{content.headline}</span>
            <br />
            <span data-word className={`${styles.word} ${styles.wordSmall}`}>{content.headlineSmall}</span>{" "}
            <span data-word className={`${styles.word} ${styles.wordAccent}`} style={lineStyle(content.headlineAccent)}>{content.headlineAccent}</span>
          </h1>

          <p className={styles.sub}>
            {content.sub}
          </p>

          <div className={styles.ctaRow}>
            <Link href="/signup" className="btn btn-primary btn-lg" id="hero-cta-primary">
              <i className="ti ti-books" aria-hidden="true" />
              {content.primaryCta}
            </Link>
            <Link href="/features" className={`btn btn-lg ${styles.ctaGhost}`} id="hero-cta-secondary">
              {content.secondaryCta}
              <i className="ti ti-arrow-right" aria-hidden="true" />
            </Link>
          </div>

          {/* Compact pill badges — from design system inspiration */}
          <div className={styles.pills}>
            {content.pills.map((p, i) => (
              <span key={i} className={styles.pill}>{p}</span>
            ))}
          </div>
        </div>

        {/* Right: admin picture, or the animated SVG illustration */}
        <div className={styles.right} aria-hidden="true">
          {content.image ? <SectionImage image={content.image} /> : <BioIllustration />}
        </div>
      </div>

      <div className={styles.scrollCue} aria-hidden="true">
        <span className={styles.scrollLine} />
      </div>
    </section>
  );
}
