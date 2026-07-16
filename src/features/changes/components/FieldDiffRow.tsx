import { Button } from "@shared/components/ui/Button";
import { cn } from "@shared/lib/utils";
import { CheckIcon, PencilIcon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ChangeDecision, FieldChange } from "../types/changes.types";

// ── Shared editor primitives ──────────────────────────────────────────────────

function EditorInput({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <div className="mb-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded border border-border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
      />
    </div>
  );
}

function EditorActions({ onSave, onCancel }: { onSave: () => void; onCancel: () => void }) {
  return (
    <div className="mt-3 flex items-center gap-2 border-t border-border pt-2">
      <Button size="sm" onClick={onSave} className="h-6 px-3 text-xs">
        Save
      </Button>
      <button
        type="button"
        onClick={onCancel}
        className="text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        Cancel
      </button>
    </div>
  );
}

function AddEntryButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-1 rounded border border-dashed border-border px-2 py-1.5 text-[0.75rem] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
    >
      <PlusIcon className="size-3" />
      {label}
    </button>
  );
}

function EntryCard({
  children,
  onRemove,
  removable,
}: {
  children: React.ReactNode;
  onRemove: () => void;
  removable: boolean;
}) {
  return (
    <div className="relative space-y-2 rounded-md border border-border bg-background/60 p-3 pr-8">
      {removable && (
        <button
          type="button"
          onClick={onRemove}
          className="absolute right-2 top-2 rounded p-0.5 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600"
          title="Remove"
        >
          <Trash2Icon className="size-3.5" />
        </button>
      )}
      {children}
    </div>
  );
}

// ── Type-specific editors ─────────────────────────────────────────────────────

interface FeeEntry {
  fee_type?: string;
  amount?: string;
  currency?: string;
  value?: number;
  frequency?: string;
  for_international_students?: string;
}

function FeeEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: FeeEntry[];
  onSave: (v: unknown) => void;
  onCancel: () => void;
}) {
  const [entries, setEntries] = useState<FeeEntry[]>(
    initial.length > 0
      ? initial
      : [{ fee_type: "", frequency: "per year", for_international_students: "Yes" }],
  );

  function update(i: number, key: keyof FeeEntry, val: string) {
    setEntries((prev) =>
      prev.map((e, idx) => {
        if (idx !== i) {
          return e;
        }
        if (key === "value") {
          return { ...e, value: val === "" ? undefined : Number(val) };
        }
        return { ...e, [key]: val || undefined };
      }),
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((entry, i) => (
        <EntryCard
          key={i}
          onRemove={() => setEntries((p) => p.filter((_, idx) => idx !== i))}
          removable={entries.length > 1}
        >
          <div className="grid grid-cols-2 gap-2">
            <EditorInput
              label="Fee type"
              value={entry.fee_type ?? ""}
              onChange={(v) => update(i, "fee_type", v)}
              placeholder="Tuition fee"
            />
            <EditorInput
              label="Currency"
              value={entry.currency ?? ""}
              onChange={(v) => update(i, "currency", v)}
              placeholder="AUD"
            />
            <EditorInput
              label="Amount (display)"
              value={entry.amount ?? ""}
              onChange={(v) => update(i, "amount", v)}
              placeholder="46,500"
            />
            <EditorInput
              label="Value (numeric)"
              type="number"
              value={String(entry.value ?? "")}
              onChange={(v) => update(i, "value", v)}
              placeholder="46500"
            />
            <EditorInput
              label="Frequency"
              value={entry.frequency ?? ""}
              onChange={(v) => update(i, "frequency", v)}
              placeholder="per year"
            />
            <div>
              <div className="mb-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-muted-foreground">
                International
              </div>
              <select
                value={entry.for_international_students ?? ""}
                onChange={(e) => update(i, "for_international_students", e.target.value)}
                className="w-full rounded border border-border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="Yes">Yes</option>
                <option value="">No</option>
              </select>
            </div>
          </div>
        </EntryCard>
      ))}
      <AddEntryButton
        label="Add fee"
        onClick={() =>
          setEntries((p) => [
            ...p,
            { fee_type: "", frequency: "per year", for_international_students: "Yes" },
          ])
        }
      />
      <EditorActions onSave={() => onSave(entries)} onCancel={onCancel} />
    </div>
  );
}

interface DeliveryMode {
  delivery_mode?: string;
  locations?: string[] | null;
}

function DeliveryModeEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: DeliveryMode[];
  onSave: (v: unknown) => void;
  onCancel: () => void;
}) {
  const [modes, setModes] = useState(() =>
    initial.length > 0
      ? initial.map((m) => ({
          delivery_mode: m.delivery_mode ?? "",
          locations: (m.locations ?? []).join(", "),
        }))
      : [{ delivery_mode: "", locations: "" }],
  );

  function update(i: number, key: "delivery_mode" | "locations", val: string) {
    setModes((prev) => prev.map((m, idx) => (idx === i ? { ...m, [key]: val } : m)));
  }

  function toValue(): DeliveryMode[] {
    return modes.map((m) => ({
      delivery_mode: m.delivery_mode || undefined,
      locations: m.locations
        ? m.locations
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    }));
  }

  return (
    <div className="space-y-2">
      {modes.map((mode, i) => (
        <EntryCard
          key={i}
          onRemove={() => setModes((p) => p.filter((_, idx) => idx !== i))}
          removable={modes.length > 1}
        >
          <EditorInput
            label="Delivery mode"
            value={mode.delivery_mode}
            onChange={(v) => update(i, "delivery_mode", v)}
            placeholder="In-Person"
          />
          <EditorInput
            label="Locations (comma-separated)"
            value={mode.locations}
            onChange={(v) => update(i, "locations", v)}
            placeholder="Sydney, NSW"
          />
        </EntryCard>
      ))}
      <AddEntryButton
        label="Add mode"
        onClick={() => setModes((p) => [...p, { delivery_mode: "", locations: "" }])}
      />
      <EditorActions onSave={() => onSave(toValue())} onCancel={onCancel} />
    </div>
  );
}

interface CourseDuration {
  value?: number;
  unit?: string;
  study_mode?: string;
}

function DurationEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: CourseDuration[];
  onSave: (v: unknown) => void;
  onCancel: () => void;
}) {
  const [durations, setDurations] = useState<CourseDuration[]>(
    initial.length > 0 ? initial : [{ study_mode: "Full-time" }],
  );

  function update(i: number, key: keyof CourseDuration, val: string) {
    setDurations((prev) =>
      prev.map((d, idx) => {
        if (idx !== i) {
          return d;
        }
        if (key === "value") {
          return { ...d, value: val === "" ? undefined : Number(val) };
        }
        return { ...d, [key]: val || undefined };
      }),
    );
  }

  return (
    <div className="space-y-2">
      {durations.map((d, i) => (
        <EntryCard
          key={i}
          onRemove={() => setDurations((p) => p.filter((_, idx) => idx !== i))}
          removable={durations.length > 1}
        >
          <div className="grid grid-cols-3 gap-2">
            <EditorInput
              label="Value"
              type="number"
              value={String(d.value ?? "")}
              onChange={(v) => update(i, "value", v)}
              placeholder="4"
            />
            <EditorInput
              label="Unit"
              value={d.unit ?? ""}
              onChange={(v) => update(i, "unit", v)}
              placeholder="years"
            />
            <EditorInput
              label="Study mode"
              value={d.study_mode ?? ""}
              onChange={(v) => update(i, "study_mode", v)}
              placeholder="Full-time"
            />
          </div>
        </EntryCard>
      ))}
      <AddEntryButton
        label="Add duration"
        onClick={() => setDurations((p) => [...p, { study_mode: "Full-time" }])}
      />
      <EditorActions onSave={() => onSave(durations)} onCancel={onCancel} />
    </div>
  );
}

interface EnglishReq {
  test_name?: string;
  scores?: Record<string, string>;
}

function EnglishReqEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: EnglishReq[];
  onSave: (v: unknown) => void;
  onCancel: () => void;
}) {
  type DraftReq = { test_name: string; scores: Array<{ key: string; val: string }> };
  const [reqs, setReqs] = useState<DraftReq[]>(() =>
    initial.length > 0
      ? initial.map((r) => ({
          test_name: r.test_name ?? "",
          scores: Object.entries(r.scores ?? {}).map(([key, val]) => ({ key, val })),
        }))
      : [{ test_name: "", scores: [{ key: "overall", val: "" }] }],
  );

  function updateName(ri: number, val: string) {
    setReqs((prev) => prev.map((r, i) => (i === ri ? { ...r, test_name: val } : r)));
  }

  function updateScore(ri: number, si: number, field: "key" | "val", val: string) {
    setReqs((prev) =>
      prev.map((r, i) =>
        i === ri
          ? { ...r, scores: r.scores.map((s, j) => (j === si ? { ...s, [field]: val } : s)) }
          : r,
      ),
    );
  }

  function toValue(): EnglishReq[] {
    return reqs.map((r) => ({
      test_name: r.test_name || undefined,
      scores: Object.fromEntries(r.scores.filter((s) => s.key).map((s) => [s.key, s.val])),
    }));
  }

  return (
    <div className="space-y-2">
      {reqs.map((req, ri) => (
        <EntryCard
          key={ri}
          onRemove={() => setReqs((p) => p.filter((_, i) => i !== ri))}
          removable={reqs.length > 1}
        >
          <EditorInput
            label="Test name"
            value={req.test_name}
            onChange={(v) => updateName(ri, v)}
            placeholder="IELTS"
          />
          <div>
            <div className="mb-1 text-[0.6rem] font-semibold uppercase tracking-wider text-muted-foreground">
              Scores
            </div>
            <div className="space-y-1">
              {req.scores.map((score, si) => (
                <div key={si} className="flex items-center gap-1.5">
                  <input
                    value={score.key}
                    placeholder="overall"
                    onChange={(e) => updateScore(ri, si, "key", e.target.value)}
                    className="w-20 rounded border border-border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                  <span className="text-xs text-muted-foreground">:</span>
                  <input
                    value={score.val}
                    placeholder="6.5"
                    onChange={(e) => updateScore(ri, si, "val", e.target.value)}
                    className="flex-1 rounded border border-border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                  {req.scores.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setReqs((prev) =>
                          prev.map((r, i) =>
                            i === ri ? { ...r, scores: r.scores.filter((_, j) => j !== si) } : r,
                          ),
                        )
                      }
                      className="text-muted-foreground hover:text-red-600 transition-colors"
                    >
                      <XIcon className="size-3" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setReqs((prev) =>
                    prev.map((r, i) =>
                      i === ri ? { ...r, scores: [...r.scores, { key: "", val: "" }] } : r,
                    ),
                  )
                }
                className="flex items-center gap-0.5 text-[0.6875rem] text-muted-foreground transition-colors hover:text-foreground"
              >
                <PlusIcon className="size-3" />
                Add score
              </button>
            </div>
          </div>
        </EntryCard>
      ))}
      <AddEntryButton
        label="Add test"
        onClick={() =>
          setReqs((p) => [...p, { test_name: "", scores: [{ key: "overall", val: "" }] }])
        }
      />
      <EditorActions onSave={() => onSave(toValue())} onCancel={onCancel} />
    </div>
  );
}

interface IntakeEntry {
  course_start_date?: string;
  application_deadlines?: string | null;
  campus?: string | null;
}

function IntakeEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: IntakeEntry[];
  onSave: (v: unknown) => void;
  onCancel: () => void;
}) {
  const [intakes, setIntakes] = useState<IntakeEntry[]>(initial.length > 0 ? initial : [{}]);

  function update(i: number, key: keyof IntakeEntry, val: string) {
    setIntakes((prev) => prev.map((e, idx) => (idx === i ? { ...e, [key]: val || undefined } : e)));
  }

  return (
    <div className="space-y-2">
      {intakes.map((intake, i) => (
        <EntryCard
          key={i}
          onRemove={() => setIntakes((p) => p.filter((_, idx) => idx !== i))}
          removable={intakes.length > 1}
        >
          <EditorInput
            label="Start date"
            value={intake.course_start_date ?? ""}
            onChange={(v) => update(i, "course_start_date", v)}
            placeholder="2026-09-01"
          />
          <EditorInput
            label="Application deadline"
            value={String(intake.application_deadlines ?? "")}
            onChange={(v) => update(i, "application_deadlines", v)}
            placeholder="2026-04-01"
          />
          <EditorInput
            label="Campus"
            value={String(intake.campus ?? "")}
            onChange={(v) => update(i, "campus", v)}
            placeholder="Main campus"
          />
        </EntryCard>
      ))}
      <AddEntryButton label="Add intake" onClick={() => setIntakes((p) => [...p, {}])} />
      <EditorActions onSave={() => onSave(intakes)} onCancel={onCancel} />
    </div>
  );
}

function TagEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: string[];
  onSave: (v: unknown) => void;
  onCancel: () => void;
}) {
  const [tags, setTags] = useState<string[]>(initial.length > 0 ? initial : [""]);

  return (
    <div className="space-y-2">
      {tags.map((tag, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <input
            value={tag}
            placeholder="Study area"
            onChange={(e) => setTags((p) => p.map((t, idx) => (idx === i ? e.target.value : t)))}
            className="flex-1 rounded border border-border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {tags.length > 1 && (
            <button
              type="button"
              onClick={() => setTags((p) => p.filter((_, idx) => idx !== i))}
              className="text-muted-foreground transition-colors hover:text-red-600"
            >
              <Trash2Icon className="size-3.5" />
            </button>
          )}
        </div>
      ))}
      <AddEntryButton label="Add area" onClick={() => setTags((p) => [...p, ""])} />
      <EditorActions onSave={() => onSave(tags.filter(Boolean))} onCancel={onCancel} />
    </div>
  );
}

function StringEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: string;
  onSave: (v: unknown) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(initial);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  return (
    <div className="space-y-2">
      <input
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onSave(value);
          }
          if (e.key === "Escape") {
            onCancel();
          }
        }}
        className="w-full rounded border border-border bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
      />
      <EditorActions onSave={() => onSave(value)} onCancel={onCancel} />
    </div>
  );
}

// ── Field editor dispatcher ───────────────────────────────────────────────────

function FieldEditor({
  path,
  value,
  onSave,
  onCancel,
}: {
  path: string;
  value: unknown;
  onSave: (v: unknown) => void;
  onCancel: () => void;
}) {
  const arr = Array.isArray(value) ? value : [];

  if (path === "fees_and_funding.fees") {
    return <FeeEditor initial={arr as FeeEntry[]} onSave={onSave} onCancel={onCancel} />;
  }
  if (path === "course_details.delivery_modes") {
    return (
      <DeliveryModeEditor initial={arr as DeliveryMode[]} onSave={onSave} onCancel={onCancel} />
    );
  }
  if (path === "course_details.course_durations") {
    return <DurationEditor initial={arr as CourseDuration[]} onSave={onSave} onCancel={onCancel} />;
  }
  if (path === "course_details.study_areas") {
    return <TagEditor initial={arr as string[]} onSave={onSave} onCancel={onCancel} />;
  }
  if (path === "admissions_requirements.english_language_requirements") {
    return <EnglishReqEditor initial={arr as EnglishReq[]} onSave={onSave} onCancel={onCancel} />;
  }
  if (path === "admissions_requirements.intakes") {
    return <IntakeEditor initial={arr as IntakeEntry[]} onSave={onSave} onCancel={onCancel} />;
  }
  if (Array.isArray(value) && value.every((v) => typeof v === "string")) {
    return <TagEditor initial={value as string[]} onSave={onSave} onCancel={onCancel} />;
  }
  return <StringEditor initial={String(value ?? "")} onSave={onSave} onCancel={onCancel} />;
}

// ── Type-specific display renderers ──────────────────────────────────────────

function FeeList({ fees }: { fees: FeeEntry[] }) {
  return (
    <div className="space-y-1.5">
      {fees.map((fee, i) => (
        <div key={i} className="rounded-md border border-border bg-background/80 px-2.5 py-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[0.8125rem] font-medium text-foreground">
              {fee.fee_type ?? "Fee"}
            </span>
            <span className="shrink-0 font-mono text-[0.8125rem] font-semibold text-foreground">
              {fee.amount ?? fee.value?.toLocaleString()}
            </span>
          </div>
          {(fee.currency || fee.frequency || fee.for_international_students === "Yes") && (
            <div className="mt-0.5 flex items-center gap-2 text-[0.75rem] text-muted-foreground">
              {fee.currency && <span className="font-mono text-[0.6875rem]">{fee.currency}</span>}
              {fee.frequency && <span>{fee.frequency}</span>}
              {fee.for_international_students === "Yes" && (
                <span className="rounded bg-blue-50 px-1.5 py-px text-[0.6875rem] font-medium text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                  International
                </span>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function DeliveryModeList({ modes }: { modes: DeliveryMode[] }) {
  return (
    <div className="space-y-1.5">
      {modes.map((mode, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="shrink-0 rounded border border-border bg-muted/60 px-2 py-0.5 text-[0.75rem] font-medium leading-5">
            {mode.delivery_mode}
          </span>
          {mode.locations && mode.locations.length > 0 && (
            <span className="text-[0.75rem] leading-5 text-muted-foreground">
              {mode.locations.join(", ")}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function DurationList({ durations }: { durations: CourseDuration[] }) {
  return (
    <div className="space-y-0.5">
      {durations.map((d, i) => (
        <div key={i} className="text-[0.8125rem]">
          {d.value} {d.unit}
          {d.study_mode && <span className="text-muted-foreground"> · {d.study_mode}</span>}
        </div>
      ))}
    </div>
  );
}

function EnglishReqList({ reqs }: { reqs: EnglishReq[] }) {
  return (
    <div className="space-y-2">
      {reqs.map((req, i) => (
        <div key={i} className="rounded-md border border-border bg-background/80 px-2.5 py-2">
          <div className="text-[0.8125rem] font-semibold">{req.test_name}</div>
          {req.scores && Object.keys(req.scores).length > 0 && (
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
              {Object.entries(req.scores).map(([key, val]) => (
                <span key={key} className="text-[0.75rem] text-muted-foreground">
                  {key}: <span className="font-medium text-foreground">{val}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function IntakeList({ intakes }: { intakes: IntakeEntry[] }) {
  return (
    <div className="space-y-1.5">
      {intakes.map((intake, i) => (
        <div key={i} className="rounded-md border border-border bg-background/80 px-2.5 py-2">
          {intake.course_start_date && (
            <div className="text-[0.8125rem]">
              Start: <span className="font-medium">{intake.course_start_date}</span>
            </div>
          )}
          {intake.application_deadlines && (
            <div className="mt-0.5 text-[0.75rem] text-muted-foreground">
              Deadline: {intake.application_deadlines}
            </div>
          )}
          {intake.campus && (
            <div className="mt-0.5 text-[0.75rem] text-muted-foreground">
              Campus: {intake.campus}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function TagList({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((item) => (
        <span
          key={item}
          className="rounded-md border border-border bg-muted/60 px-2 py-0.5 text-[0.75rem]"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function renderValue(path: string, value: unknown, isNewValue = false): React.ReactNode {
  if (value === null || value === undefined) {
    if (isNewValue) {
      return (
        <span className="inline-flex items-center gap-1 text-xs italic text-amber-600 dark:text-amber-400">
          Not found in scrape
        </span>
      );
    }
    return <span className="text-sm italic text-muted-foreground">—</span>;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <span className="text-sm italic text-muted-foreground">—</span>;
    }
    if (path === "fees_and_funding.fees") {
      return <FeeList fees={value as FeeEntry[]} />;
    }
    if (path === "course_details.delivery_modes") {
      return <DeliveryModeList modes={value as DeliveryMode[]} />;
    }
    if (path === "course_details.course_durations") {
      return <DurationList durations={value as CourseDuration[]} />;
    }
    if (path === "course_details.study_areas") {
      return <TagList items={value as string[]} />;
    }
    if (path === "admissions_requirements.english_language_requirements") {
      return <EnglishReqList reqs={value as EnglishReq[]} />;
    }
    if (path === "admissions_requirements.intakes") {
      return <IntakeList intakes={value as IntakeEntry[]} />;
    }
    if (value.every((item) => typeof item === "string")) {
      return <TagList items={value as string[]} />;
    }
    return (
      <pre className="max-h-28 overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs text-foreground/80">
        {JSON.stringify(value, null, 2)}
      </pre>
    );
  }

  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return <span className="break-words text-sm">{String(value)}</span>;
  }

  return (
    <pre className="max-h-28 overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs text-foreground/80">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

// ── FieldDiffRow ──────────────────────────────────────────────────────────────

interface FieldDiffRowProps {
  field: FieldChange;
  localDecision: ChangeDecision;
  editedValue?: unknown;
  onAccept: () => void;
  onReject: () => void;
  onEdit?: (value: unknown) => void;
}

export function FieldDiffRow({
  field,
  localDecision,
  editedValue,
  onAccept,
  onReject,
  onEdit,
}: FieldDiffRowProps) {
  const [isEditing, setIsEditing] = useState(false);

  const isAccepted = localDecision === "accepted";
  const isRejected = localDecision === "rejected";
  const displayNewValue = editedValue !== undefined ? editedValue : field.newValue;
  const isEdited = editedValue !== undefined;

  return (
    <div
      className={cn(
        "grid grid-cols-[1fr_1fr_auto] gap-0 border-b border-border last:border-0 transition-colors",
        isAccepted && "bg-green-50/50 dark:bg-green-950/20",
        isRejected && "bg-red-50/50 dark:bg-red-950/20",
      )}
    >
      {/* Field label */}
      <div className="col-span-3 px-3 pb-0 pt-2.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {field.section.replace(/_/g, " ")}
        </span>
        <span className="mx-1 text-[10px] text-muted-foreground/50">/</span>
        <span className="text-xs font-medium text-foreground">{field.label}</span>
      </div>

      {/* Current live data */}
      <div className="bg-red-50/60 px-3 pb-3 pt-2 dark:bg-red-950/30">
        {renderValue(field.path, field.oldValue)}
      </div>

      {/* New scraped data — editable */}
      <div className="group relative bg-green-50/60 px-3 pb-3 pt-2 dark:bg-green-950/30">
        {isEditing ? (
          <FieldEditor
            path={field.path}
            value={displayNewValue}
            onSave={(v) => {
              onEdit?.(v);
              setIsEditing(false);
            }}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
          <>
            {renderValue(field.path, displayNewValue, true)}
            {isEdited && (
              <span className="mt-1.5 block text-[0.625rem] font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                Edited
              </span>
            )}
          </>
        )}
        {onEdit && !isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            title="Edit this value before accepting"
            className="absolute right-2 top-2 rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:bg-muted/60 hover:text-foreground group-hover:opacity-100"
          >
            <PencilIcon className="size-3" />
          </button>
        )}
      </div>

      {/* Accept / Reject */}
      <div className="flex flex-col justify-center gap-1 px-2 py-2">
        <Button
          size="icon-sm"
          variant={isAccepted ? "default" : "outline"}
          className={cn(
            "h-7 w-7",
            isAccepted && "border-green-600 bg-green-600 hover:bg-green-700",
            !isAccepted && "hover:border-green-400 hover:bg-green-50 hover:text-green-700",
          )}
          onClick={onAccept}
          title="Accept this change"
        >
          <CheckIcon className="size-3.5" />
        </Button>
        <Button
          size="icon-sm"
          variant={isRejected ? "destructive" : "outline"}
          className={cn(
            "h-7 w-7",
            !isRejected && "hover:border-red-400 hover:bg-red-50 hover:text-red-700",
          )}
          onClick={onReject}
          title="Reject this change"
        >
          <XIcon className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
