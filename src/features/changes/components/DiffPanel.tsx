import { Button } from "@shared/components/ui/Button";
import { Skeleton } from "@shared/components/ui/Skeleton";
import { CheckCheckIcon, XCircleIcon } from "lucide-react";
import type { ChangeDecision, FieldChange, ProductChange } from "../types/changes.types";
import { FieldDiffRow } from "./FieldDiffRow";

interface DiffPanelProps {
  change: ProductChange;
  localDecisions: Map<string, ChangeDecision>;
  localEdits: Map<string, unknown>;
  onFieldDecide: (path: string, decision: "accepted" | "rejected") => void;
  onFieldEdit: (path: string, value: unknown) => void;
  onApproveAll: () => void;
  onRejectAll: () => void;
  onApply: () => void;
  isApplying: boolean;
}

export function DiffPanel({
  change,
  localDecisions,
  localEdits,
  onFieldDecide,
  onFieldEdit,
  onApproveAll,
  onRejectAll,
  onApply,
  isApplying,
}: DiffPanelProps) {
  const decidedCount = change.fields.filter((f) => {
    const d = localDecisions.get(f.path) ?? f.decision;
    return d !== "pending";
  }).length;

  // Group fields by section
  const sections = new Map<string, FieldChange[]>();
  for (const field of change.fields) {
    const group = sections.get(field.section) ?? [];
    group.push(field);
    sections.set(field.section, group);
  }

  const scrapedDate = new Date(change.scrapedAt).toLocaleDateString("en-AU", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border shrink-0">
        <h2 className="font-semibold text-sm leading-tight">{change.courseName}</h2>
        <p className="text-xs text-muted-foreground mt-0.5">{change.institutionName}</p>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-xs text-muted-foreground">Scraped {scrapedDate}</span>
          <span className="text-xs text-muted-foreground">
            {change.fields.length} {change.fields.length === 1 ? "change" : "changes"}
          </span>
        </div>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-[1fr_1fr_auto] gap-0 border-b border-border bg-muted/40 shrink-0">
        <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Current Live Data
        </div>
        <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          New Scraped Data
        </div>
        <div className="w-[52px]" />
      </div>

      {/* Scrollable diff content */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {Array.from(sections.entries()).map(([section, fields]) => (
          <div key={section}>
            <div className="px-3 py-1.5 bg-muted/30 border-b border-border">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {section.replace(/_/g, " ")}
              </span>
            </div>
            {fields.map((field) => (
              <FieldDiffRow
                key={field.path}
                field={field}
                localDecision={localDecisions.get(field.path) ?? field.decision}
                editedValue={localEdits.get(field.path)}
                onAccept={() => onFieldDecide(field.path, "accepted")}
                onReject={() => onFieldDecide(field.path, "rejected")}
                onEdit={(value) => onFieldEdit(field.path, value)}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Sticky footer */}
      <div className="px-4 py-3 border-t border-border bg-background shrink-0 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={onApproveAll}
            className="gap-1.5 text-green-700 border-green-300 hover:bg-green-50 hover:border-green-400"
          >
            <CheckCheckIcon className="size-3.5" />
            Approve all
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onRejectAll}
            className="gap-1.5 text-red-700 border-red-300 hover:bg-red-50 hover:border-red-400"
          >
            <XCircleIcon className="size-3.5" />
            Reject all
          </Button>
        </div>
        <Button size="sm" onClick={onApply} disabled={decidedCount === 0 || isApplying}>
          {isApplying
            ? "Applying…"
            : `Apply ${decidedCount} decision${decidedCount === 1 ? "" : "s"}`}
        </Button>
      </div>
    </div>
  );
}

export function DiffPanelSkeleton() {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border shrink-0 space-y-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-3 w-36" />
      </div>
      <div className="flex-1 p-4 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-1">
            <Skeleton className="h-3 w-24" />
            <div className="grid grid-cols-2 gap-2">
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DiffPanelEmpty() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 text-muted-foreground">
      <p className="text-sm font-medium">Select a course to review its changes</p>
      <p className="text-xs mt-1">
        Choose a course from the list on the left to see its side-by-side comparison.
      </p>
    </div>
  );
}
