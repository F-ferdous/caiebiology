"use client";

import { useEffect, useRef } from "react";
import type { HomeContent } from "@/lib/homeContent";
import { useHomeSection } from "@/lib/homeContentStore";
import styles from "./AISection.module.css";
import SectionImage from "./SectionImage";

/** Text between **double stars** is highlighted. */
function highlighted(text: string) {
  return text.split("**").map((part, i) =>
    i % 2 ? <span key={i} className={styles.highlight}>{part}</span> : part
  );
}

function SampleChat({ content }: { content: HomeContent["ai"] }) {
  return (
    <>
      <div className={styles.chatHeader}>
        <div className={styles.chatBadge}>
          <i className="ti ti-sparkles" />
          <span>CAIE-BIOLOGY AI</span>
        </div>
        <div className={styles.chatDots}>
          <span /><span /><span />
        </div>
      </div>

      <div className={styles.chatMessages}>
        <div className={`${styles.chatMsg} ${styles.chatMsgUser}`}>
          <p>{content.chatQuestion}</p>
        </div>

        <div className={`${styles.chatMsg} ${styles.chatMsgAI}`}>
          <p>{highlighted(content.chatAnswer)}</p>
          {content.chatTag && (
            <div className={styles.chatMsgMeta}>
              <i className="ti ti-check" /> {content.chatTag}
            </div>
          )}
        </div>

        <div className={`${styles.chatMsg} ${styles.chatMsgUser}`}>
          <p>{content.chatFollowUp}</p>
        </div>

        <div className={styles.chatTyping}>
          <span /><span /><span />
        </div>
      </div>

      <div className={styles.chatInput}>
        <span className={styles.chatPlaceholder}>Ask anything...</span>
        <button className={styles.chatSend} aria-label="Send">
          <i className="ti ti-send" />
        </button>
      </div>
    </>
  );
}

export default function AISection() {
  const content = useHomeSection("ai");
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { el.classList.add(styles.visible); obs.disconnect(); }
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className={styles.section} id="ai" aria-labelledby="ai-headline">
      <div className={styles.bgGlow} aria-hidden="true" />

      <div className={`container ${styles.inner}`}>
        {/* Left: very short copy */}
        <div className={styles.content}>
          <span className="section-label" style={{ color: "var(--red-200)" }}>{content.label}</span>

          <h2 id="ai-headline" className={styles.headline}>
            {content.title}<br />
            <span className={styles.accent}>{content.titleAccent}</span>
          </h2>

          <p className={styles.sub}>
            {content.sub}
          </p>

          {/* 3 feature pills — no paragraphs */}
          <div className={styles.pillRow}>
            {content.pills.map((p, i) => (
              <span key={i} className={styles.featurePill}>
                <i className="ti ti-check" aria-hidden="true" />
                {p}
              </span>
            ))}
          </div>

          <a href="#signup" className="btn btn-ghost btn-lg" id="ai-cta" style={{ marginTop: "8px" }}>
            <i className="ti ti-sparkles" aria-hidden="true" />
            {content.cta}
          </a>
        </div>

        {/* Right: admin picture, or the sample chat */}
        <div className={styles.chatDemo} aria-hidden="true">
          {content.image ? <SectionImage image={content.image} /> : <SampleChat content={content} />}
        </div>
      </div>
    </section>
  );
}
