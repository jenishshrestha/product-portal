import { Popover, PopoverContent, PopoverTrigger } from "@shared/components/ui/Popover/Popover";
import { cn } from "@shared/lib/utils";
import { HistoryIcon } from "lucide-react";
import type { FieldHistoryEntry } from "../../api/products.service";
import { useProductFieldHistory } from "../../api/useProducts";

interface FieldHistoryPopoverProps {
  productId: string;
  fieldPath: string;
  label: string;
  formatValue: (value: unknown) => string;
}

const SOURCE_LABELS: Record<FieldHistoryEntry["source"], string> = {
  manual: "Manual edit",
  scrape: "Scraped",
  import: "Import",
};

const SOURCE_COLORS: Record<FieldHistoryEntry["source"], string> = {
  manual:
    "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800",
  scrape:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
  import:
    "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700",
};

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

// Realistic-looking dummy entries shown when no real history exists yet.
// Replaced automatically once the backend has recorded real changes.
const DUMMY_HISTORY: Record<string, FieldHistoryEntry[]> = {
  "fees_and_funding.fees": [
    {
      value: [
        {
          fee_type: "Tuition",
          frequency: "Per year",
          amount: "AU$28,400",
          value: 28400,
          currency: "AUD",
        },
      ],
      changedAt: daysAgo(14),
      source: "scrape",
      changedBy: null,
      note: "Annual fee update from university website",
    },
    {
      value: [
        {
          fee_type: "Tuition",
          frequency: "Per year",
          amount: "AU$26,800",
          value: 26800,
          currency: "AUD",
        },
      ],
      changedAt: daysAgo(90),
      source: "manual",
      changedBy: "admin@heubert.com",
      note: "Corrected fee after confirmation with institution",
    },
    {
      value: [
        {
          fee_type: "Tuition",
          frequency: "Per year",
          amount: "AU$25,500",
          value: 25500,
          currency: "AUD",
        },
      ],
      changedAt: daysAgo(180),
      source: "scrape",
      changedBy: null,
      note: null,
    },
    {
      value: [
        {
          fee_type: "Tuition",
          frequency: "Per year",
          amount: "AU$24,200",
          value: 24200,
          currency: "AUD",
        },
      ],
      changedAt: daysAgo(365),
      source: "scrape",
      changedBy: null,
      note: "Previous year fee",
    },
    {
      value: [
        {
          fee_type: "Tuition",
          frequency: "Per year",
          amount: "AU$22,000",
          value: 22000,
          currency: "AUD",
        },
      ],
      changedAt: daysAgo(545),
      source: "import",
      changedBy: null,
      note: "Initial data import",
    },
  ],
  "admissions_requirements.intakes": [
    {
      value: [
        { course_start_date: "2025-07-01", application_deadlines: "2025-04-30" },
        { course_start_date: "2026-02-01", application_deadlines: "2025-11-30" },
      ],
      changedAt: daysAgo(21),
      source: "scrape",
      changedBy: null,
      note: "New 2026 intake window added",
    },
    {
      value: [
        { course_start_date: "2025-02-01", application_deadlines: "2024-12-15" },
        { course_start_date: "2025-07-01", application_deadlines: "2025-04-30" },
      ],
      changedAt: daysAgo(120),
      source: "manual",
      changedBy: "admin@heubert.com",
      note: "Updated application deadlines",
    },
    {
      value: [
        { course_start_date: "2024-07-01", application_deadlines: "2024-04-15" },
        { course_start_date: "2025-02-01", application_deadlines: "2024-11-30" },
      ],
      changedAt: daysAgo(270),
      source: "scrape",
      changedBy: null,
      note: null,
    },
    {
      value: [{ course_start_date: "2024-03-01", application_deadlines: "2023-12-01" }],
      changedAt: daysAgo(400),
      source: "scrape",
      changedBy: null,
      note: "Annual intake update",
    },
    {
      value: [{ course_start_date: "2023-07-01", application_deadlines: "2023-04-30" }],
      changedAt: daysAgo(545),
      source: "import",
      changedBy: null,
      note: "Initial data import",
    },
  ],
  "institution_details.institution_locations": [
    {
      value: [
        { city: "Auckland", country: "New Zealand" },
        { city: "Wellington", country: "New Zealand" },
      ],
      changedAt: daysAgo(30),
      source: "scrape",
      changedBy: null,
      note: "Wellington campus added",
    },
    {
      value: [{ city: "Auckland", country: "New Zealand" }],
      changedAt: daysAgo(150),
      source: "manual",
      changedBy: "admin@heubert.com",
      note: "Corrected campus address",
    },
    {
      value: [{ city: "Auckland City Campus", country: "New Zealand" }],
      changedAt: daysAgo(300),
      source: "scrape",
      changedBy: null,
      note: null,
    },
    {
      value: [{ city: "Auckland", country: "NZ" }],
      changedAt: daysAgo(450),
      source: "manual",
      changedBy: "admin@heubert.com",
      note: "Added second campus",
    },
    {
      value: [{ city: "Main Campus", country: "New Zealand" }],
      changedAt: daysAgo(545),
      source: "import",
      changedBy: null,
      note: "Initial data import",
    },
  ],
};

function formatRelativeTime(isoString: string): string {
  const diffDays = Math.floor((Date.now() - new Date(isoString).getTime()) / 86_400_000);
  if (diffDays < 1) {
    return "Today";
  }
  if (diffDays === 1) {
    return "Yesterday";
  }
  if (diffDays < 30) {
    return `${diffDays} days ago`;
  }
  if (diffDays < 60) {
    return "1 month ago";
  }
  if (diffDays < 365) {
    return `${Math.floor(diffDays / 30)} months ago`;
  }
  if (diffDays < 730) {
    return "1 year ago";
  }
  return `${Math.floor(diffDays / 365)} years ago`;
}

function formatAbsoluteDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function FieldHistoryPopover({
  productId,
  fieldPath,
  label,
  formatValue,
}: FieldHistoryPopoverProps) {
  const { data: allHistory, isLoading } = useProductFieldHistory(productId);

  // Use real data when available, fall back to dummy data so the UI is always demonstrable.
  const realEntries: FieldHistoryEntry[] = allHistory?.[fieldPath] ?? [];
  const isDummy = !isLoading && realEntries.length === 0;
  const entries = isDummy ? (DUMMY_HISTORY[fieldPath] ?? []) : realEntries;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={`View history for ${label}`}
          className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted hover:text-foreground"
        >
          <HistoryIcon className="size-3" />
          History
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={6} className="w-80 p-0 shadow-lg">
        <div className="border-b border-border px-4 py-3">
          <p className="text-[0.8125rem] font-medium text-foreground">{label} — change history</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {entries.length === 0
              ? "No history recorded yet"
              : `${entries.length} previous ${entries.length === 1 ? "version" : "versions"}`}
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-2 p-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-md bg-muted" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-muted-foreground">
            History is recorded when fields are edited manually or when scraped changes are
            approved.
          </div>
        ) : (
          <>
            {isDummy && (
              <div className="border-b border-border/60 bg-muted/40 px-4 py-2">
                <p className="text-[0.6875rem] text-muted-foreground">
                  Sample data — real history is recorded as changes are made.
                </p>
              </div>
            )}
            <ol className="divide-y divide-border">
              {entries.map((entry, i) => (
                <li key={i} className="px-4 py-3">
                  <div className="mb-1.5 flex items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded border px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.04em]",
                        SOURCE_COLORS[entry.source],
                      )}
                    >
                      {SOURCE_LABELS[entry.source]}
                    </span>
                    <span
                      className="ml-auto text-[0.6875rem] text-muted-foreground"
                      title={formatAbsoluteDate(entry.changedAt)}
                    >
                      {formatRelativeTime(entry.changedAt)}
                    </span>
                  </div>

                  <p className="text-[0.8125rem] leading-snug text-foreground">
                    {formatValue(entry.value)}
                  </p>

                  {(entry.changedBy || entry.note) && (
                    <div className="mt-1 text-[0.6875rem] text-muted-foreground">
                      {entry.changedBy && <span>{entry.changedBy}</span>}
                      {entry.changedBy && entry.note && <span> · </span>}
                      {entry.note && <span className="italic">{entry.note}</span>}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
