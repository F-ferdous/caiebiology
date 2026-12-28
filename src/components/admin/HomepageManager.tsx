"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useHomeContent, saveHomeSection } from "@/lib/homeContentStore";
import {
  DEFAULT_HOME_CONTENT,
  HOME_SECTIONS,
  ICON_OPTIONS,
  isSafeHref,
  type Field,
  type HomeSection,
  type HomeSectionKey,
  type LeafField,
} from "@/lib/homeContent";
import {
  deleteHomeImages,
  IMAGE_TYPES,
  isDraftImage,
  MAX_IMAGE_MB,
  uploadHomeImage,
  type DraftImage,
} from "@/lib/homeImages";
import styles from "./AssistantsManager.module.css";
import own from "./HomepageManager.module.css";

type Row = Record<string, unknown>;
type Drafts = Partial<Record<HomeSectionKey, Row>>;
type Notice = { kind: "success" | "error"; text: string };

/* --------------------------------------------------------------- helpers -- */

/** Visit every value of a section, including those inside list rows. */
function mapImages(value: unknown, fn: (image: DraftImage) => unknown): unknown {
  if (isDraftImage(value)) return fn(value);
  if (Array.isArray(value)) return value.map((v) => mapImages(v, fn));
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mapImages(v, fn)]));
  }
  return value;
}

function collectImages(value: unknown): DraftImage[] {
  const found: DraftImage[] = [];
  mapImages(value, (image) => found.push(image));
  return found;
}

function trimStrings(value: unknown): unknown {
  if (typeof value === "string") return value.trim();
  if (isDraftImage(value)) return value;
  if (Array.isArray(value)) return value.map(trimStrings);
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, trimStrings(v)]));
  }
  return value;
}

function leafError(field: LeafField, value: unknown, where = ""): string | null {
  if (field.kind === "image" || field.kind === "icon") return null;
  const name = `${where}${field.label}`;
  if (!value) return field.optional ? null : `${name} can't be empty.`;
  if (field.kind === "url" && !isSafeHref(value as string)) {
    return `${name} must start with https://, mailto:, tel:, / or #.`;
  }
  return null;
}

function findError(fields: Field[], value: Row): string | null {
  for (const field of fields) {
    if (field.kind === "strings") {
      const blank = (value[field.key] as string[]).findIndex((v) => !v);
      if (blank >= 0) return `${field.label}: ${field.itemLabel} ${blank + 1} can't be empty.`;
    } else if (field.kind === "list") {
      for (const [i, row] of (value[field.key] as Row[]).entries()) {
        for (const leaf of field.fields) {
          const error = leafError(leaf, row[leaf.key], `${field.label}, ${field.itemLabel} ${i + 1}: `);
          if (error) return error;
        }
      }
    } else {
      const error = leafError(field, value[field.key]);
      if (error) return error;
    }
  }
  return null;
}

function blankRow(fields: LeafField[]): Row {
  return Object.fromEntries(
    fields.map((f) => [f.key, f.kind === "image" ? null : f.kind === "icon" ? "ti-check" : ""])
  );
}

/* ---------------------------------------------------------------- fields -- */

type ControlProps<T> = { id: string; value: T; onChange: (value: T) => void };

function ImageControl({
  id, value, onChange, label, hint,
}: ControlProps<DraftImage | null> & { label: string; hint?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const pick = async (file: File | undefined) => {
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return setError("Please choose a JPG, PNG or WebP picture.");
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) return setError(`That picture is over ${MAX_IMAGE_MB} MB.`);
    try {
      (await createImageBitmap(file)).close();
    } catch {
      return setError("That picture can't be opened. Try another file.");
    }
    setError("");
    onChange({ url: URL.createObjectURL(file), path: "", file });
  };

  return (
    <div className={styles.field}>
      <span className={styles.label} id={`${id}-label`}>{label}</span>
      <div className={own.imageRow}>
        <div className={own.preview}>
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value.url} alt={`Current: ${label}`} />
          ) : (
            <span><i className="ti ti-photo" aria-hidden="true" />Built-in illustration</span>
          )}
        </div>
        <div className={own.imageActions}>
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            hidden
            onChange={(e) => pick(e.target.files?.[0])}
          />
          <div className={own.buttonRow}>
            <button
              type="button"
              className="btn btn-secondary"
              aria-describedby={`${id}-label`}
              onClick={() => inputRef.current?.click()}
            >
              <i className="ti ti-upload" aria-hidden="true" /> {value ? "Change picture" : "Upload picture"}
            </button>
            {value && (
              <button
                type="button"
                className="btn btn-secondary"
                aria-describedby={`${id}-label`}
                onClick={() => { setError(""); onChange(null); }}
              >
                Use built-in illustration
              </button>
            )}
          </div>
          <p className={styles.hint}>{hint ? `${hint} ` : ""}JPG, PNG or WebP, up to {MAX_IMAGE_MB} MB.</p>
          {error && <p className={own.fieldError} role="alert">{error}</p>}
        </div>
      </div>
    </div>
  );
}

function LeafControl({
  field, id, value, onChange,
}: ControlProps<unknown> & { field: LeafField }) {
  if (field.kind === "image") {
    return (
      <ImageControl
        id={id}
        label={field.label}
        hint={field.hint}
        value={value as DraftImage | null}
        onChange={onChange}
      />
    );
  }

  const current = value as string;

  if (field.kind === "icon") {
    const known = ICON_OPTIONS.some((o) => o.value === current);
    return (
      <div className={styles.field}>
        <label className={styles.label} htmlFor={id}>{field.label}</label>
        <div className={own.iconPicker}>
          <span className={own.iconPreview} aria-hidden="true"><i className={`ti ${current}`} /></span>
          <select id={id} className={styles.input} value={current} onChange={(e) => onChange(e.target.value)}>
            {!known && <option value={current}>Current icon</option>}
            {ICON_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>
    );
  }

  const shared = {
    id,
    className: styles.input,
    value: current,
    maxLength: field.max,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {field.label} {field.optional && <span className={styles.hint}>(optional)</span>}
      </label>
      {field.kind === "textarea" ? (
        <textarea {...shared} className={`${styles.input} ${own.textarea}`} rows={3} />
      ) : (
        <input {...shared} type="text" inputMode={field.kind === "url" ? "url" : undefined}
          placeholder={field.kind === "url" ? "https://…" : undefined} />
      )}
      {field.hint && <p className={styles.hint}>{field.hint}</p>}
    </div>
  );
}

function RowTools({
  name, index, count, onMove, onRemove,
}: {
  name: string;
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
}) {
  return (
    <div className={styles.actions}>
      <button type="button" className={styles.iconBtn} aria-label={`Move ${name} up`}
        disabled={index === 0} onClick={() => onMove(index - 1)}>
        <i className="ti ti-arrow-up" aria-hidden="true" />
      </button>
      <button type="button" className={styles.iconBtn} aria-label={`Move ${name} down`}
        disabled={index === count - 1} onClick={() => onMove(index + 1)}>
        <i className="ti ti-arrow-down" aria-hidden="true" />
      </button>
      <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
        aria-label={`Remove ${name}`} onClick={onRemove}>
        <i className="ti ti-trash" aria-hidden="true" />
      </button>
    </div>
  );
}

function moved<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

function FieldControl({ field, id, value, onChange }: ControlProps<unknown> & { field: Field }) {
  if (field.kind !== "strings" && field.kind !== "list") {
    return <LeafControl field={field} id={id} value={value} onChange={onChange} />;
  }

  const items = value as unknown[];
  const replace = (i: number, item: unknown) => onChange(items.map((v, j) => (j === i ? item : v)));
  const tools = (i: number) => (
    <RowTools
      name={`${field.itemLabel} ${i + 1}`}
      index={i}
      count={items.length}
      onMove={(to) => onChange(moved(items, i, to))}
      onRemove={() => onChange(items.filter((_, j) => j !== i))}
    />
  );

  return (
    <fieldset className={own.group}>
      <legend className={own.groupTitle}>{field.label}</legend>
      {field.kind === "list" && field.hint && <p className={styles.hint}>{field.hint}</p>}

      {field.kind === "strings"
        ? (items as string[]).map((item, i) => (
            <div key={i} className={own.stringRow}>
              <input
                className={styles.input}
                aria-label={`${field.itemLabel} ${i + 1}`}
                value={item}
                maxLength={field.max}
                onChange={(e) => replace(i, e.target.value)}
              />
              {tools(i)}
            </div>
          ))
        : (items as Row[]).map((row, i) => (
            <div key={i} className={own.card} role="group" aria-label={`${field.itemLabel} ${i + 1}`}>
              <div className={own.cardHeader}>
                <span className={own.cardTitle}>{field.itemLabel} {i + 1}</span>
                {!field.fixed && tools(i)}
              </div>
              <div className={own.cardFields}>
                {field.fields.map((leaf) => (
                  <LeafControl
                    key={leaf.key}
                    field={leaf}
                    id={`${id}-${i}-${leaf.key}`}
                    value={row[leaf.key]}
                    onChange={(v) => replace(i, { ...row, [leaf.key]: v })}
                  />
                ))}
              </div>
            </div>
          ))}

      {!(field.kind === "list" && field.fixed) && (
        <button
          type="button"
          className={`btn btn-secondary ${own.addBtn}`}
          disabled={items.length >= field.maxItems}
          onClick={() => onChange([...items, field.kind === "list" ? blankRow(field.fields) : ""])}
        >
          <i className="ti ti-plus" aria-hidden="true" />
          {items.length >= field.maxItems
            ? `Limit of ${field.maxItems} reached`
            : `Add ${field.itemLabel.toLowerCase()}`}
        </button>
      )}
    </fieldset>
  );
}

/* --------------------------------------------------------------- manager -- */

export default function HomepageManager() {
  const { content, status } = useHomeContent();
  const [activeKey, setActiveKey] = useState<HomeSectionKey>("hero");
  const [drafts, setDrafts] = useState<Drafts>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const section = HOME_SECTIONS.find((s) => s.key === activeKey) as HomeSection;
  const saved = content[activeKey] as Row;
  const draft = drafts[activeKey];
  const value = draft ?? saved;
  const hasDrafts = Object.keys(drafts).length > 0;

  // Closing the tab would silently drop unsaved edits
  useEffect(() => {
    if (!hasDrafts) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasDrafts]);

  const setDraft = (next: Row | undefined) => {
    setNotice(null);
    setDrafts((prev) => {
      const { [activeKey]: _old, ...rest } = prev;
      void _old;
      return next ? { ...rest, [activeKey]: next } : rest;
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft || saving) return;

    const cleaned = trimStrings(draft) as Row;
    const error = findError(section.fields, cleaned);
    if (error) {
      setNotice({ kind: "error", text: error });
      return;
    }

    setSaving(true);
    setNotice(null);
    const uploaded: string[] = [];
    try {
      const done = new Map<string, unknown>();
      for (const image of collectImages(cleaned)) {
        if (!image.file) continue;
        const stored = await uploadHomeImage(section.key, image.file);
        uploaded.push(stored.path);
        done.set(image.url, stored);
      }
      const next = mapImages(cleaned, (image) => done.get(image.url) ?? { url: image.url, path: image.path });
      await saveHomeSection(section.key, next);

      const kept = new Set(collectImages(next).map((i) => i.path));
      void deleteHomeImages(collectImages(saved).map((i) => i.path).filter((p) => !kept.has(p)));
      collectImages(cleaned).forEach((i) => i.file && URL.revokeObjectURL(i.url));

      setDraft(undefined);
      setNotice({ kind: "success", text: `${section.label} saved. The homepage is updated.` });
    } catch (err) {
      void deleteHomeImages(uploaded);
      const denied = String((err as { code?: string })?.code ?? "").match(/permission-denied|unauthorized/);
      setNotice({
        kind: "error",
        text: denied
          ? "Not saved: this account isn't allowed to edit the homepage. Log in again as admin."
          : "Not saved: couldn't reach the server. Your edits are still here — please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Homepage</h1>
          <p className={styles.pageSubtitle}>
            Change the words, numbers and pictures on the public homepage, one section at a time.
          </p>
        </div>
        <a href={`/#${section.anchor}`} target="_blank" rel="noopener" className="btn btn-secondary">
          <i className="ti ti-external-link" aria-hidden="true" /> View on homepage
        </a>
      </header>

      <nav className={own.tabs} aria-label="Homepage sections">
        {HOME_SECTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`${own.tab} ${s.key === activeKey ? own.tabOn : ""}`}
            aria-current={s.key === activeKey ? "true" : undefined}
            disabled={saving}
            onClick={() => { setActiveKey(s.key); setNotice(null); }}
          >
            <i className={`ti ${s.icon}`} aria-hidden="true" /> {s.label}
            {drafts[s.key] && <span className={own.dot} role="img" aria-label="unsaved changes" />}
          </button>
        ))}
      </nav>

      {status === "error" ? (
        <div className={styles.configWarning} role="alert">
          <i className="ti ti-alert-triangle" aria-hidden="true" />
          <div>
            <strong>Couldn&apos;t load the homepage content</strong>
            <p>Check your connection and reload this page. Editing is off so nothing gets overwritten.</p>
          </div>
        </div>
      ) : status === "loading" ? (
        <section className={styles.panel}><p className={styles.emptyText}>Loading homepage content…</p></section>
      ) : (
        <form key={activeKey} className={styles.panel} onSubmit={handleSave} noValidate>
          <div className={own.sectionHeader}>
            <div>
              <h2 className={styles.panelTitle}>{section.label}</h2>
              <p className={own.sectionIntro}>{section.description}</p>
            </div>
            <button
              type="button"
              className={own.resetBtn}
              disabled={saving}
              onClick={() => setDraft(DEFAULT_HOME_CONTENT[activeKey] as Row)}
            >
              <i className="ti ti-restore" aria-hidden="true" /> Fill with original
            </button>
          </div>

          <fieldset className={own.fields} disabled={saving}>
            {section.fields.map((field) => (
              <FieldControl
                key={field.key}
                field={field}
                id={`home-${section.key}-${field.key}`}
                value={value[field.key]}
                onChange={(v) => setDraft({ ...value, [field.key]: v })}
              />
            ))}
          </fieldset>

          <div className={own.saveBar}>
            <p
              className={`${own.saveStatus} ${notice ? own[notice.kind] : ""}`}
              role={notice?.kind === "error" ? "alert" : "status"}
            >
              {saving ? "Saving…" : notice?.text ?? (draft ? "You have unsaved changes." : "No unsaved changes.")}
            </p>
            <div className={own.buttonRow}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!draft || saving}
                onClick={() => setDraft(undefined)}
              >
                Discard
              </button>
              <button type="submit" className="btn btn-primary" disabled={!draft || saving}>
                <i className="ti ti-device-floppy" aria-hidden="true" /> Save section
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
