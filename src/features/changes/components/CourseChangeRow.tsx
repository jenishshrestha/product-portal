import { cn } from "@shared/lib/utils";
import type { ChangeDecision, ProductChange } from "../types/changes.types";

interface CourseChangeRowProps {
  change: ProductChange;
  localDecisions: Map<string, ChangeDecision>;
  isSelected: boolean;
  onSelect: () => void;
}

export function CourseChangeRow({
  change,
  localDecisions,
  isSelected,
  onSelect,
}: CourseChangeRowProps) {
  const pendingCount = change.fields.filter((f) => {
    const d = localDecisions.get(f.path) ?? f.decision;
    return d === "pending";
  }).length;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full text-left px-4 py-3 border-b border-border transition-colors hover:bg-accent/50",
        isSelected && "bg-accent",
      )}
    >
      <p className="text-sm font-medium leading-tight truncate">{change.courseName}</p>
      <p className="text-xs text-muted-foreground truncate mt-0.5">{change.institutionName}</p>
      <div className="flex items-center gap-2 mt-2">
        <DamageBar change={change} localDecisions={localDecisions} />
        {pendingCount > 0 && (
          <span className="shrink-0 text-xs font-medium text-muted-foreground">
            {pendingCount} pending
          </span>
        )}
      </div>
    </button>
  );
}

function DamageBar({
  change,
  localDecisions,
}: {
  change: ProductChange;
  localDecisions: Map<string, ChangeDecision>;
}) {
  if (change.fields.length === 0) {
    return null;
  }
  return (
    <div className="flex gap-px flex-1 h-1.5 overflow-hidden rounded-full">
      {change.fields.map((f) => {
        const d = localDecisions.get(f.path) ?? f.decision;
        return (
          <div
            key={f.path}
            className={cn(
              "flex-1 rounded-full",
              d === "accepted" && "bg-green-500",
              d === "rejected" && "bg-red-500",
              d === "pending" && "bg-muted-foreground/30",
            )}
          />
        );
      })}
    </div>
  );
}
