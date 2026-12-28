import {
  addDoc,
  collection,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";

// The reusable notification engine. ANY feature (announcements, resources,
// tests, mark uploads, …) creates one doc in the `Notifications` collection via
// queueNotification(); the `sendNotification` Cloud Function picks it up and
// pushes it to the matching students. Students also read this collection as
// their in-app Notices feed. To notify from a new feature, just call
// queueNotification() — no new backend code needed.

export type NotifyType = "announcement" | "resource" | "test" | "mark";

/** Who a notification reaches. "groups" = any of several classes/batches
 *  (centres are resolved to their batches when the notice is saved). */
export type NotifyTarget = "all" | "class" | "batch" | "student" | "groups";

/** Announcement-only presentation fields. */
export type AnnouncementCategory = "general" | "schedule" | "exam" | "result" | "holiday" | "event";
export type AnnouncementPriority = "normal" | "important" | "urgent";
/** How the "groups" audience was picked in the composer (for display + editing). */
export type AudienceKind = "classes" | "batches" | "centres";

export const ANNOUNCEMENT_CATEGORIES: { key: AnnouncementCategory; label: string }[] = [
  { key: "general", label: "General" },
  { key: "schedule", label: "Schedule change" },
  { key: "exam", label: "Exam" },
  { key: "result", label: "Result" },
  { key: "holiday", label: "Holiday / closure" },
  { key: "event", label: "Event" },
];

export const ANNOUNCEMENT_PRIORITIES: { key: AnnouncementPriority; label: string }[] = [
  { key: "normal", label: "Normal" },
  { key: "important", label: "Important" },
  { key: "urgent", label: "Urgent" },
];

export type NotifyRecord = {
  id: string;
  type: NotifyType;
  title: string;
  body: string;
  /** Where tapping the notification should take the student. */
  url: string;
  target: NotifyTarget;
  class: string | null;
  batchId: string | null;
  batchLabel: string | null;
  /** Set for target "student". */
  studentId: string | null;
  /** Set for target "groups": a student matches if their class OR batch is listed. */
  classes?: string[];
  batchIds?: string[];
  audienceKind?: AudienceKind | null;
  /** Centre names picked in the composer (their batches are in batchIds). */
  centres?: string[];
  /** Human labels for the picked classes/batches/centres. */
  audienceLabels?: string[];
  /** Missing on older docs = published. Drafts are never pushed or shown to students. */
  status?: "draft" | "published";
  category?: AnnouncementCategory;
  priority?: AnnouncementPriority;
  pinned?: boolean;
  /** Hidden from students after this moment. */
  expiresAt?: Timestamp | null;
  publishedAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  createdBy: string;
  createdByRole: "admin" | "assistant" | "system";
  createdAt: Timestamp | null;
};

/** Per-type presentation + default landing page for the in-app feed. */
export const NOTIFY_TYPES: Record<
  NotifyType,
  { label: string; icon: string; url: string }
> = {
  announcement: { label: "Announcement", icon: "ti-speakerphone", url: "/student/notices" },
  resource: { label: "Resource", icon: "ti-books", url: "/student/resources" },
  test: { label: "Test", icon: "ti-clipboard-check", url: "/student/tests" },
  mark: { label: "Result", icon: "ti-report-analytics", url: "/student/tests" },
};

export function notifyTypeMeta(type: string) {
  return NOTIFY_TYPES[type as NotifyType] ?? NOTIFY_TYPES.announcement;
}

/** Does this notification reach the given student? Mirrors the Cloud Function's
 *  targeting so the in-app feed and the push notifications stay consistent. */
export function notificationMatchesStudent(
  n: Pick<NotifyRecord, "target" | "class" | "batchId" | "studentId" | "classes" | "batchIds">,
  student: { id?: string; class?: string; batchId?: string }
): boolean {
  switch (n.target) {
    case "all":
      return true;
    case "class":
      return !!n.class && n.class === student.class;
    case "batch":
      return !!n.batchId && n.batchId === student.batchId;
    case "student":
      return !!n.studentId && n.studentId === student.id;
    case "groups":
      return (
        (!!student.class && (n.classes ?? []).includes(student.class)) ||
        (!!student.batchId && (n.batchIds ?? []).includes(student.batchId))
      );
    default:
      return false;
  }
}

/** Published and not past its "show until" date. */
export function isNotificationLive(
  n: Pick<NotifyRecord, "status" | "expiresAt">,
  now = Date.now()
): boolean {
  if (n.status === "draft") return false;
  return !n.expiresAt || n.expiresAt.toMillis() > now;
}

/** Pinned first, then newest first (by publish time, falling back to creation). */
export function compareNotifications(a: NotifyRecord, b: NotifyRecord): number {
  if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
  const t = (n: NotifyRecord) => (n.publishedAt ?? n.createdAt)?.toMillis() ?? Date.now();
  return t(b) - t(a);
}

/** Human-readable audience label. */
export function notificationAudience(
  n: Pick<NotifyRecord, "target" | "class" | "batchLabel" | "audienceLabels">
): string {
  switch (n.target) {
    case "all":
      return "All students";
    case "class":
      return n.class ? `Class ${n.class}` : "A class";
    case "batch":
      return n.batchLabel ? `Batch · ${n.batchLabel}` : "A batch";
    case "student":
      return "You";
    case "groups":
      return n.audienceLabels?.length ? n.audienceLabels.join(", ") : "Selected groups";
    default:
      return "Students";
  }
}

export type QueueNotificationInput = {
  type: NotifyType;
  title: string;
  body: string;
  target: NotifyTarget;
  /** Overrides the type's default landing URL when provided. */
  url?: string;
  class?: string | null;
  batchId?: string | null;
  batchLabel?: string | null;
  studentId?: string | null;
  createdBy?: string;
  createdByRole?: "admin" | "assistant" | "system";
  /** Announcement extras (status, category, priority, pin, expiry, group audience). */
  extra?: Partial<
    Pick<
      NotifyRecord,
      | "classes"
      | "batchIds"
      | "audienceKind"
      | "centres"
      | "audienceLabels"
      | "status"
      | "category"
      | "priority"
      | "pinned"
      | "expiresAt"
    >
  >;
};

/**
 * Enqueue a notification. One write to `Notifications` fans out to every
 * matching student's device (via the Cloud Function) and shows in their Notices
 * feed. Call this from any feature that should alert students.
 */
export async function queueNotification(input: QueueNotificationInput): Promise<string> {
  const ref = await addDoc(collection(getFirebaseDb(), "Notifications"), {
    type: input.type,
    title: input.title.trim(),
    body: input.body.trim(),
    url: input.url ?? notifyTypeMeta(input.type).url,
    target: input.target,
    class: input.target === "all" ? null : input.class ?? null,
    batchId: input.target === "batch" ? input.batchId ?? null : null,
    batchLabel: input.target === "batch" ? input.batchLabel ?? null : null,
    studentId: input.target === "student" ? input.studentId ?? null : null,
    createdBy: input.createdBy ?? "system",
    createdByRole: input.createdByRole ?? "system",
    ...input.extra,
    publishedAt: input.extra?.status === "draft" ? null : serverTimestamp(),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}
