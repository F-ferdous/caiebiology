"use client";

import { useEffect, useMemo, useState, FormEvent } from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import {
  ASSISTANT_EMAIL_DOMAIN,
  getFirebaseAuth,
  getFirebaseDb,
  isFirebaseConfigured,
} from "@/lib/firebase";
import type { PanelRole } from "@/lib/panelRole";
import {
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_PRIORITIES,
  compareNotifications,
  isNotificationLive,
  notificationAudience,
  notificationMatchesStudent,
  queueNotification,
  type AnnouncementCategory,
  type AnnouncementPriority,
  type AudienceKind,
  type NotifyRecord,
} from "@/lib/notify";
import styles from "./AssistantsManager.module.css";
import a from "./AnnouncementsManager.module.css";

type BatchOption = {
  id: string;
  class: string;
  time: string;
  location: string;
};

type StudentLite = { id: string; class?: string; batchId?: string };

type ModalState =
  | { status: "closed" }
  | { status: "busy"; title: string; text: string }
  | { status: "success"; title: string; text: string }
  | { status: "error"; message: string }
  | { status: "confirm"; announcement: NotifyRecord };

type Tab = "live" | "drafts" | "expired" | "all";

type Audience = "all" | AudienceKind;

/** The composer's working copy of an announcement. */
type Draft = {
  title: string;
  body: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  audience: Audience;
  classes: string[];
  batchIds: string[];
  centres: string[];
  /** yyyy-mm-dd from the date input, or "". */
  until: string;
  pinned: boolean;
};

type ComposerState =
  | { open: false }
  | { open: true; editing: NotifyRecord | null; draft: Draft; saving: boolean; error: string };

const classOptions = ["IX", "X", "XI", "XII"];

const emptyDraft: Draft = {
  title: "",
  body: "",
  category: "general",
  priority: "normal",
  audience: "all",
  classes: [],
  batchIds: [],
  centres: [],
  until: "",
  pinned: false,
};

function batchLabelOf(b: BatchOption) {
  return `${b.time} — ${b.location} (Class ${b.class})`;
}

function formatDate(ts: Timestamp | Date | null | undefined) {
  if (!ts) return "";
  const d = ts instanceof Date ? ts : ts.toDate();
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function toDateInput(ts: Timestamp | null | undefined) {
  if (!ts) return "";
  const d = ts.toDate();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "Show until" a date means visible through the end of that day. */
function endOfDay(value: string): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 999);
}

function todayInput() {
  return toDateInput(Timestamp.now());
}

/** Who's posting — "admin", or the assistant's username. */
function currentAuthor(role: PanelRole): string {
  if (role === "admin") return "admin";
  const email = getFirebaseAuth().currentUser?.email ?? "";
  return email.endsWith(`@${ASSISTANT_EMAIL_DOMAIN}`) ? email.split("@")[0] : "assistant";
}

function categoryLabel(key?: string) {
  return ANNOUNCEMENT_CATEGORIES.find((c) => c.key === key)?.label ?? "General";
}

function draftFrom(n: NotifyRecord): Draft {
  // Older notices used a single class/batch target — map them onto the groups picker.
  const legacyClass = n.target === "class" && n.class ? [n.class] : [];
  const legacyBatch = n.target === "batch" && n.batchId ? [n.batchId] : [];
  const audience: Audience =
    n.target === "groups"
      ? n.audienceKind ?? "classes"
      : n.target === "class"
        ? "classes"
        : n.target === "batch"
          ? "batches"
          : "all";
  return {
    title: n.title,
    body: n.body,
    category: n.category ?? "general",
    priority: n.priority ?? "normal",
    audience,
    classes: n.classes ?? legacyClass,
    batchIds: n.audienceKind === "centres" ? [] : n.batchIds ?? legacyBatch,
    centres: n.centres ?? [],
    until: toDateInput(n.expiresAt),
    pinned: !!n.pinned,
  };
}

function statusOf(n: NotifyRecord): "draft" | "expired" | "live" {
  if (n.status === "draft") return "draft";
  return isNotificationLive(n) ? "live" : "expired";
}

export default function AnnouncementsManager({ role = "admin" }: { role?: PanelRole }) {
  const [announcements, setAnnouncements] = useState<NotifyRecord[]>([]);
  const [batches, setBatches] = useState<BatchOption[]>([]);
  const [students, setStudents] = useState<StudentLite[]>([]);
  const [loadingList, setLoadingList] = useState(isFirebaseConfigured);
  const [modal, setModal] = useState<ModalState>({ status: "closed" });
  const [composer, setComposer] = useState<ComposerState>({ open: false });
  const [tab, setTab] = useState<Tab>("live");

  // Live notice feed
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    // The Announcements section shows the announcement-type notifications; other
    // types (resources, tests, marks) are posted from their own sections.
    const q = query(collection(getFirebaseDb(), "Notifications"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setAnnouncements(
          snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<NotifyRecord, "id">) }))
            .filter((n) => n.type === "announcement")
        );
        setLoadingList(false);
      },
      () => setLoadingList(false)
    );
    return unsub;
  }, []);

  // Batches feed the audience picker
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const q = query(collection(getFirebaseDb(), "Batches"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snap) => {
      setBatches(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BatchOption, "id">) })));
    });
  }, []);

  // Students power the "reaches N students" counts
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return onSnapshot(
      collection(getFirebaseDb(), "Students"),
      (snap) => {
        setStudents(
          snap.docs.map((d) => {
            const s = d.data() as { class?: string; batchId?: string };
            return { id: d.id, class: s.class, batchId: s.batchId };
          })
        );
      },
      () => {}
    );
  }, []);

  const centres = useMemo(
    () => [...new Set(batches.map((b) => b.location).filter(Boolean))].sort(),
    [batches]
  );

  const reachOf = (n: Pick<NotifyRecord, "target" | "class" | "batchId" | "studentId" | "classes" | "batchIds">) =>
    students.filter((s) => notificationMatchesStudent(n, s)).length;

  /** Turn the composer's audience choice into the stored targeting fields. */
  const targetingOf = (d: Draft) => {
    if (d.audience === "all") {
      return { target: "all" as const, classes: [], batchIds: [], centres: [], audienceLabels: [] };
    }
    if (d.audience === "classes") {
      return {
        target: "groups" as const,
        classes: d.classes,
        batchIds: [],
        centres: [],
        audienceLabels: d.classes.map((c) => `Class ${c}`),
      };
    }
    if (d.audience === "batches") {
      const picked = batches.filter((b) => d.batchIds.includes(b.id));
      return {
        target: "groups" as const,
        classes: [],
        batchIds: picked.map((b) => b.id),
        centres: [],
        audienceLabels: picked.map(batchLabelOf),
      };
    }
    return {
      target: "groups" as const,
      classes: [],
      batchIds: batches.filter((b) => d.centres.includes(b.location)).map((b) => b.id),
      centres: d.centres,
      audienceLabels: d.centres,
    };
  };

  const counts = useMemo(() => {
    const c = { live: 0, drafts: 0, expired: 0, all: announcements.length };
    for (const n of announcements) {
      const s = statusOf(n);
      if (s === "live") c.live++;
      else if (s === "draft") c.drafts++;
      else c.expired++;
    }
    return c;
  }, [announcements]);

  const shown = announcements
    .filter((n) => {
      const s = statusOf(n);
      if (tab === "live") return s === "live";
      if (tab === "drafts") return s === "draft";
      if (tab === "expired") return s === "expired";
      return true;
    })
    .sort(compareNotifications);

  // ---- Composer ----
  const openComposer = (editing: NotifyRecord | null, draft: Draft = emptyDraft) =>
    setComposer({ open: true, editing, draft, saving: false, error: "" });

  const closeComposer = () => setComposer({ open: false });

  const patch = (p: Partial<Draft>) =>
    setComposer((c) => (c.open ? { ...c, draft: { ...c.draft, ...p }, error: "" } : c));

  useEffect(() => {
    if (!composer.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setComposer((c) => (c.open && !c.saving ? { open: false } : c));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [composer.open]);

  const save = async (publish: boolean) => {
    if (!composer.open) return;
    const { draft: d, editing } = composer;
    const title = d.title.trim();
    const body = d.body.trim();
    const fail = (error: string) => setComposer((c) => (c.open ? { ...c, error } : c));

    if (!title) return fail("Give the announcement a title.");
    if (publish && !body) return fail("Write the message students will see.");
    const t = targetingOf(d);
    if (publish && d.audience !== "all") {
      const picked =
        d.audience === "classes" ? d.classes : d.audience === "batches" ? d.batchIds : d.centres;
      if (picked.length === 0) return fail(`Choose at least one ${d.audience.slice(0, -1)}.`);
      if (t.classes.length === 0 && t.batchIds.length === 0) {
        return fail("The selected centres have no batches yet.");
      }
    }
    const expires = endOfDay(d.until);
    if (publish && expires && expires.getTime() < Date.now()) {
      return fail("“Show until” is in the past — pick today or a later date.");
    }

    setComposer((c) => (c.open ? { ...c, saving: true, error: "" } : c));
    const fields = {
      classes: t.classes,
      batchIds: t.batchIds,
      centres: t.centres,
      audienceLabels: t.audienceLabels,
      audienceKind: d.audience === "all" ? null : d.audience,
      status: publish ? ("published" as const) : ("draft" as const),
      category: d.category,
      priority: d.priority,
      pinned: d.pinned,
      expiresAt: expires ? Timestamp.fromDate(expires) : null,
    };

    try {
      if (editing) {
        await updateDoc(doc(getFirebaseDb(), "Notifications", editing.id), {
          ...fields,
          title,
          body,
          target: t.target,
          class: null,
          batchId: null,
          batchLabel: null,
          ...(publish && !editing.publishedAt ? { publishedAt: serverTimestamp() } : {}),
          updatedAt: serverTimestamp(),
        });
      } else {
        await queueNotification({
          type: "announcement",
          title,
          body,
          target: t.target,
          createdBy: currentAuthor(role),
          createdByRole: role,
          extra: fields,
        });
      }
      closeComposer();
      const wasLive = editing && editing.status !== "draft";
      setTab(publish ? "live" : "drafts");
      setModal({
        status: "success",
        title: publish ? (wasLive ? "Announcement updated" : "Announcement published") : "Draft saved",
        text: publish
          ? wasLive
            ? "Students will see the updated notice."
            : "Students with notifications on will be alerted on their devices."
          : "Only admins can see drafts. Publish it when you're ready.",
      });
    } catch (err) {
      const code = (err as { code?: string }).code ?? (err as Error).message;
      setComposer((c) => (c.open ? { ...c, saving: false, error: `Could not save. (${code})` } : c));
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    save(true);
  };

  // ---- Card actions ----
  const run = async (busyTitle: string, fn: () => Promise<unknown>, done?: { title: string; text: string }) => {
    if (done) setModal({ status: "busy", title: busyTitle, text: "One moment…" });
    try {
      await fn();
      setModal(done ? { status: "success", ...done } : { status: "closed" });
    } catch (err) {
      const code = (err as { code?: string }).code ?? (err as Error).message;
      setModal({ status: "error", message: `${busyTitle.replace("…", "")} failed. (${code})` });
    }
  };

  const ref = (n: NotifyRecord) => doc(getFirebaseDb(), "Notifications", n.id);

  const togglePin = (n: NotifyRecord) =>
    run("Updating…", () => updateDoc(ref(n), { pinned: !n.pinned, updatedAt: serverTimestamp() }));

  const toggleVisibility = (n: NotifyRecord) => {
    if (n.status === "draft") {
      if (n.expiresAt && n.expiresAt.toMillis() < Date.now()) {
        setModal({ status: "error", message: "Its “Show until” date has passed — edit it first." });
        return;
      }
      return run(
        "Publishing…",
        () =>
          updateDoc(ref(n), {
            status: "published",
            ...(n.publishedAt ? {} : { publishedAt: serverTimestamp() }),
            updatedAt: serverTimestamp(),
          }),
        { title: "Announcement published", text: `“${n.title}” is now visible to students.` }
      );
    }
    return run(
      "Hiding…",
      () => updateDoc(ref(n), { status: "draft", updatedAt: serverTimestamp() }),
      { title: "Moved to drafts", text: `“${n.title}” is hidden from students.` }
    );
  };

  const duplicate = (n: NotifyRecord) =>
    openComposer(null, { ...draftFrom(n), title: `${n.title} (copy)`, pinned: false });

  const handleDelete = (n: NotifyRecord) =>
    run("Deleting…", () => deleteDoc(ref(n)), {
      title: "Announcement deleted",
      text: `“${n.title}” was removed.`,
    });

  const tabs: { key: Tab; label: string }[] = [
    { key: "live", label: "Live" },
    { key: "drafts", label: "Drafts" },
    { key: "expired", label: "Expired" },
    { key: "all", label: "All" },
  ];

  const emptyText: Record<Tab, string> = {
    live: "Nothing live right now — post a new announcement.",
    drafts: "No drafts. Save an announcement as a draft to finish it later.",
    expired: "No expired announcements.",
    all: "No announcements yet — post your first one.",
  };

  // ---- Composer preview ----
  const preview: NotifyRecord | null = composer.open
    ? (() => {
        const d = composer.draft;
        const t = targetingOf(d);
        const expires = endOfDay(d.until);
        return {
          ...(composer.editing ?? ({} as NotifyRecord)),
          id: composer.editing?.id ?? "preview",
          type: "announcement",
          title: d.title.trim() || "Untitled announcement",
          body: d.body.trim(),
          target: t.target,
          classes: t.classes,
          batchIds: t.batchIds,
          audienceLabels: t.audienceLabels,
          category: d.category,
          priority: d.priority,
          pinned: d.pinned,
          expiresAt: expires ? Timestamp.fromDate(expires) : null,
        };
      })()
    : null;

  return (
    <div className={styles.wrap}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Announcements</h1>
          <p className={styles.pageSubtitle}>
            Notices for students — schedule changes, exams and results. Target everyone, or
            specific classes, batches or centres.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => openComposer(null)}
          disabled={!isFirebaseConfigured}
        >
          <i className="ti ti-plus" aria-hidden="true" /> New announcement
        </button>
      </header>

      {!isFirebaseConfigured && (
        <div className={styles.configWarning} role="alert">
          <i className="ti ti-alert-triangle" aria-hidden="true" />
          <div>
            <strong>Firebase is not configured.</strong>
            <p>
              Add your Firebase web app keys to <code>.env.local</code> and restart the dev server.
            </p>
          </div>
        </div>
      )}

      {/* ---- Tabs ---- */}
      <div className={a.tabs} role="tablist" aria-label="Filter announcements">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`${a.tab} ${tab === t.key ? a.tabOn : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label} <span className={a.tabCount}>{counts[t.key]}</span>
          </button>
        ))}
      </div>

      {/* ---- List ---- */}
      {loadingList ? (
        <p className={styles.emptyText}>Loading announcements…</p>
      ) : shown.length === 0 ? (
        <div className={`${styles.panel} ${styles.empty}`}>
          <i className="ti ti-speakerphone" aria-hidden="true" />
          <p className={styles.emptyText}>{emptyText[tab]}</p>
        </div>
      ) : (
        <ul className={a.grid} role="list">
          {shown.map((n) => {
            const s = statusOf(n);
            return (
              <li key={n.id} className={a.item}>
                <AnnouncementCard n={n} />
                <div className={a.itemFooter}>
                  <div className={a.itemFooterInfo}>
                    <span
                      className={`badge ${s === "live" ? "badge-success" : "badge-default"} ${s === "expired" ? a.badgeExpired : ""}`}
                    >
                      {s === "live" ? "Live" : s === "draft" ? "Draft" : "Expired"}
                    </span>
                    <span className={a.reach}>
                      <i className="ti ti-users" aria-hidden="true" /> {reachOf(n)} students
                    </span>
                  </div>
                  <div className={a.itemActions}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label={`Edit ${n.title}`}
                      title="Edit"
                      onClick={() => openComposer(n, draftFrom(n))}
                    >
                      <i className="ti ti-pencil" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label={n.pinned ? `Unpin ${n.title}` : `Pin ${n.title}`}
                      title={n.pinned ? "Unpin" : "Pin to top"}
                      onClick={() => togglePin(n)}
                    >
                      <i className={`ti ${n.pinned ? "ti-pinned-off" : "ti-pin"}`} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label={n.status === "draft" ? `Publish ${n.title}` : `Hide ${n.title}`}
                      title={n.status === "draft" ? "Publish" : "Hide (move to drafts)"}
                      onClick={() => toggleVisibility(n)}
                    >
                      <i className={`ti ${n.status === "draft" ? "ti-eye" : "ti-eye-off"}`} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label={`Duplicate ${n.title}`}
                      title="Duplicate"
                      onClick={() => duplicate(n)}
                    >
                      <i className="ti ti-copy" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconBtnDanger} ${a.deleteBtn}`}
                      aria-label={`Delete ${n.title}`}
                      title="Delete"
                      onClick={() => setModal({ status: "confirm", announcement: n })}
                    >
                      <i className="ti ti-trash" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* ---- Composer ---- */}
      {composer.open && preview && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="composer-title">
          <form className={a.composer} onSubmit={handleSubmit} noValidate>
            <div className={a.composerHeader}>
              <h2 id="composer-title" className={a.composerTitle}>
                {composer.editing ? "Edit announcement" : "New announcement"}
              </h2>
              <button type="button" className={a.closeBtn} aria-label="Close" onClick={closeComposer}>
                <i className="ti ti-x" aria-hidden="true" />
              </button>
            </div>

            <div className={a.composerBody}>
              <div className={styles.field}>
                <label className={a.fieldLabel} htmlFor="ann-title">Title</label>
                <input
                  className={`${styles.input} ${a.bigInput}`}
                  id="ann-title"
                  type="text"
                  placeholder="e.g. Class X mock exam on Saturday"
                  value={composer.draft.title}
                  maxLength={100}
                  onChange={(e) => patch({ title: e.target.value })}
                  autoFocus
                />
              </div>

              <div className={styles.field}>
                <div className={a.labelRow}>
                  <label className={a.fieldLabel} htmlFor="ann-body">Message</label>
                  <span className={a.labelHint}>Line breaks are kept</span>
                </div>
                <textarea
                  className={`${styles.input} ${a.bigInput} ${a.textarea}`}
                  id="ann-body"
                  placeholder="Details students need — time, place, what to bring…"
                  value={composer.draft.body}
                  maxLength={1000}
                  rows={6}
                  onChange={(e) => patch({ body: e.target.value })}
                />
              </div>

              <div className={styles.field}>
                <span className={a.fieldLabel}>Category</span>
                <div className={a.pills} role="radiogroup" aria-label="Category">
                  {ANNOUNCEMENT_CATEGORIES.map((c) => (
                    <button
                      key={c.key}
                      type="button"
                      role="radio"
                      aria-checked={composer.draft.category === c.key}
                      className={`${a.pill} ${composer.draft.category === c.key ? a.pillOn : ""}`}
                      onClick={() => patch({ category: c.key })}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.field}>
                <span className={a.fieldLabel}>Priority</span>
                <div className={a.pills} role="radiogroup" aria-label="Priority">
                  {ANNOUNCEMENT_PRIORITIES.map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      role="radio"
                      aria-checked={composer.draft.priority === p.key}
                      className={`${a.pill} ${composer.draft.priority === p.key ? a.pillOn : ""}`}
                      onClick={() => patch({ priority: p.key })}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <fieldset className={a.audienceBox}>
                <legend className={a.audienceLegend}>Who should see it?</legend>
                <div className={a.pills} role="radiogroup" aria-label="Audience">
                  {(
                    [
                      { key: "all", label: "Everyone" },
                      { key: "classes", label: "Classes" },
                      { key: "batches", label: "Batches" },
                      { key: "centres", label: "Centres" },
                    ] as { key: Audience; label: string }[]
                  ).map((o) => (
                    <button
                      key={o.key}
                      type="button"
                      role="radio"
                      aria-checked={composer.draft.audience === o.key}
                      className={`${a.pill} ${composer.draft.audience === o.key ? a.pillOn : ""}`}
                      onClick={() => patch({ audience: o.key })}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>

                {composer.draft.audience !== "all" && (
                  <div className={a.picker}>
                    <span className={a.pickerHint}>
                      Select one or more {composer.draft.audience}
                    </span>
                    <div className={a.pills}>
                      {composer.draft.audience === "classes" &&
                        classOptions.map((c) => (
                          <Toggle
                            key={c}
                            label={`Class ${c}`}
                            on={composer.draft.classes.includes(c)}
                            onClick={() => patch({ classes: toggle(composer.draft.classes, c) })}
                          />
                        ))}
                      {composer.draft.audience === "batches" &&
                        (batches.length === 0 ? (
                          <span className={a.pickerHint}>No batches yet.</span>
                        ) : (
                          batches.map((b) => (
                            <Toggle
                              key={b.id}
                              label={batchLabelOf(b)}
                              on={composer.draft.batchIds.includes(b.id)}
                              onClick={() => patch({ batchIds: toggle(composer.draft.batchIds, b.id) })}
                            />
                          ))
                        ))}
                      {composer.draft.audience === "centres" &&
                        (centres.length === 0 ? (
                          <span className={a.pickerHint}>No centres yet — add batches first.</span>
                        ) : (
                          centres.map((c) => (
                            <Toggle
                              key={c}
                              label={c}
                              on={composer.draft.centres.includes(c)}
                              onClick={() => patch({ centres: toggle(composer.draft.centres, c) })}
                            />
                          ))
                        ))}
                    </div>
                  </div>
                )}

                <p className={a.reach}>
                  <i className="ti ti-users" aria-hidden="true" /> Reaches {reachOf(preview)} students
                  right now
                </p>
              </fieldset>

              <div className={a.untilRow}>
                <div className={styles.field}>
                  <div className={a.labelRow}>
                    <label className={a.fieldLabel} htmlFor="ann-until">Show until</label>
                    <span className={a.labelHint}>Optional</span>
                  </div>
                  <input
                    className={`${styles.input} ${a.bigInput}`}
                    id="ann-until"
                    type="date"
                    min={todayInput()}
                    value={composer.draft.until}
                    onChange={(e) => patch({ until: e.target.value })}
                  />
                </div>
                <label className={a.pinToggle}>
                  <span>
                    <i className="ti ti-pin" aria-hidden="true" /> Pin to top
                  </span>
                  <input
                    type="checkbox"
                    checked={composer.draft.pinned}
                    onChange={(e) => patch({ pinned: e.target.checked })}
                  />
                </label>
              </div>

              <div className={styles.field}>
                <span className={a.fieldLabel}>Preview</span>
                <AnnouncementCard n={preview} previewDate={new Date()} />
              </div>

              {composer.error && (
                <p className={a.formError} role="alert">
                  <i className="ti ti-alert-circle" aria-hidden="true" /> {composer.error}
                </p>
              )}
            </div>

            <div className={a.composerFooter}>
              <button type="button" className="btn btn-secondary" onClick={closeComposer} disabled={composer.saving}>
                Cancel
              </button>
              <div className={a.footerRight}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => save(false)}
                  disabled={composer.saving}
                >
                  {composer.editing && composer.editing.status !== "draft" ? "Move to drafts" : "Save draft"}
                </button>
                <button type="submit" className="btn btn-primary" disabled={composer.saving}>
                  <i className="ti ti-speakerphone" aria-hidden="true" />
                  {composer.saving
                    ? "Saving…"
                    : composer.editing && composer.editing.status !== "draft"
                      ? "Update"
                      : "Publish"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ---- Status modal ---- */}
      {modal.status !== "closed" && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-label="Announcement dialog">
          {modal.status === "confirm" ? (
            <div className={styles.modal}>
              <div className={`${styles.modalIcon} ${styles.modalIconError}`} aria-hidden="true">
                <i className="ti ti-trash" />
              </div>
              <h3 className={styles.modalTitle}>Delete announcement?</h3>
              <p className={styles.modalText}>
                <strong>{modal.announcement.title}</strong> will be removed from the students&apos;
                feed. This can&apos;t be undone.
              </p>
              <div className={styles.modalActions}>
                <button className="btn btn-secondary" onClick={() => setModal({ status: "closed" })}>
                  Cancel
                </button>
                <button className={`btn ${styles.btnDanger}`} onClick={() => handleDelete(modal.announcement)}>
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.modal}>
              {modal.status === "busy" && (
                <>
                  <div className={styles.spinner} aria-hidden="true" />
                  <h3 className={styles.modalTitle}>{modal.title}</h3>
                  <p className={styles.modalText}>{modal.text}</p>
                </>
              )}
              {modal.status === "success" && (
                <>
                  <div className={`${styles.modalIcon} ${styles.modalIconSuccess}`} aria-hidden="true">
                    <i className="ti ti-circle-check" />
                  </div>
                  <h3 className={styles.modalTitle}>{modal.title}</h3>
                  <p className={styles.modalText}>{modal.text}</p>
                  <button className="btn btn-primary" onClick={() => setModal({ status: "closed" })}>
                    Done
                  </button>
                </>
              )}
              {modal.status === "error" && (
                <>
                  <div className={`${styles.modalIcon} ${styles.modalIconError}`} aria-hidden="true">
                    <i className="ti ti-alert-circle" />
                  </div>
                  <h3 className={styles.modalTitle}>Something went wrong</h3>
                  <p className={styles.modalText}>{modal.message}</p>
                  <button className="btn btn-secondary" onClick={() => setModal({ status: "closed" })}>
                    Close
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} className={`${a.pill} ${a.pillSmall} ${on ? a.pillOn : ""}`} onClick={onClick}>
      {on && <i className="ti ti-check" aria-hidden="true" />} {label}
    </button>
  );
}

/** The announcement as students will see it — used in the list and the composer preview. */
function AnnouncementCard({ n, previewDate }: { n: NotifyRecord; previewDate?: Date }) {
  const priority = n.priority ?? "normal";
  const date = previewDate ?? (n.publishedAt ?? n.createdAt)?.toDate() ?? new Date();
  return (
    <article className={`${a.card} ${priority !== "normal" ? a[`card_${priority}`] : ""}`}>
      <div className={a.cardTop}>
        <div className={a.cardChips}>
          <span className={a.catChip}>{categoryLabel(n.category)}</span>
          {priority === "important" && (
            <span className={`${a.flag} ${a.flagImportant}`}>
              <i className="ti ti-alert-triangle" aria-hidden="true" /> Important
            </span>
          )}
          {priority === "urgent" && (
            <span className={`${a.flag} ${a.flagUrgent}`}>
              <i className="ti ti-urgent" aria-hidden="true" /> Urgent
            </span>
          )}
          {n.pinned && (
            <span className={a.flag}>
              <i className="ti ti-pin" aria-hidden="true" /> Pinned
            </span>
          )}
        </div>
        <span className={a.cardDate}>{formatDate(date)}</span>
      </div>
      <h3 className={a.cardTitle}>{n.title}</h3>
      {n.body && <p className={a.cardBody}>{n.body}</p>}
      <div className={a.cardMeta}>
        <span>For: {n.target === "all" ? "Everyone" : notificationAudience(n)}</span>
        {n.expiresAt && (
          <span>
            <i className="ti ti-calendar-time" aria-hidden="true" /> Until {formatDate(n.expiresAt)}
          </span>
        )}
      </div>
    </article>
  );
}
