import { PageHeader } from "@shared/components/PageHeader";
import { Button } from "@shared/components/ui/Button";
import { Skeleton } from "@shared/components/ui/Skeleton";
import { CheckCheckIcon, XCircleIcon } from "lucide-react";
import { useState } from "react";
import { useApplyChange, useBulkApplyChanges, useChange, useChanges } from "./api/useChanges";
import { ChangeConfirmDialog } from "./components/ChangeConfirmDialog";
import { CourseChangeRow } from "./components/CourseChangeRow";
import { DiffPanel, DiffPanelEmpty, DiffPanelSkeleton } from "./components/DiffPanel";
import type { ChangeDecision, FieldDecision } from "./types/changes.types";

interface ConfirmState {
  open: boolean;
  action: "approve" | "reject";
  scope: "course" | "all";
}

export function ChangesPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // localDecisions: changeId -> (fieldPath -> decision)
  const [localDecisions, setLocalDecisions] = useState<Map<string, Map<string, ChangeDecision>>>(
    new Map(),
  );
  // localEdits: changeId -> (fieldPath -> edited value)
  const [localEdits, setLocalEdits] = useState<Map<string, Map<string, unknown>>>(new Map());
  const [confirmState, setConfirmState] = useState<ConfirmState>({
    open: false,
    action: "approve",
    scope: "all",
  });

  const { data: changesData, isLoading: isLoadingList } = useChanges({ status: "pending" });
  const { data: selectedChange, isLoading: isLoadingDetail } = useChange(selectedId);
  const { mutate: applyChange, isPending: isApplying } = useApplyChange();
  const { mutate: bulkApply, isPending: isBulkApplying } = useBulkApplyChanges();

  const changes = changesData?.data ?? [];

  function getDecisionsForChange(changeId: string): Map<string, ChangeDecision> {
    return localDecisions.get(changeId) ?? new Map();
  }

  function setFieldDecision(changeId: string, path: string, decision: ChangeDecision) {
    setLocalDecisions((prev) => {
      const next = new Map(prev);
      const forChange = new Map(next.get(changeId) ?? new Map());
      forChange.set(path, decision);
      next.set(changeId, forChange);
      return next;
    });
  }

  function setFieldEdit(changeId: string, path: string, value: unknown) {
    setLocalEdits((prev) => {
      const next = new Map(prev);
      const forChange = new Map(next.get(changeId) ?? new Map());
      forChange.set(path, value);
      next.set(changeId, forChange);
      return next;
    });
  }

  function setAllFieldDecisions(changeId: string, decision: "accepted" | "rejected") {
    const change = changes.find((c) => c.id === changeId) ?? selectedChange;
    if (!change) {
      return;
    }
    setLocalDecisions((prev) => {
      const next = new Map(prev);
      const forChange = new Map<string, ChangeDecision>();
      for (const f of change.fields) {
        forChange.set(f.path, decision);
      }
      next.set(changeId, forChange);
      return next;
    });
  }

  function openConfirm(action: "approve" | "reject", scope: "course" | "all") {
    setConfirmState({ open: true, action, scope });
  }

  function handleConfirm() {
    const { action, scope } = confirmState;
    setConfirmState((s) => ({ ...s, open: false }));

    if (scope === "all") {
      const changeIds = changes.map((c) => c.id);
      bulkApply(
        { changeIds, action },
        {
          onSuccess: () => {
            setLocalDecisions(new Map());
            setLocalEdits(new Map());
            setSelectedId(null);
          },
        },
      );
    } else if (scope === "course" && selectedId && selectedChange) {
      const decisionMap = getDecisionsForChange(selectedId);
      // Set all fields to the bulk decision, then apply
      const fields: FieldDecision[] = selectedChange.fields.map((f) => ({
        path: f.path,
        decision: action === "approve" ? "accepted" : "rejected",
      }));
      applyChange(
        { id: selectedId, fields },
        {
          onSuccess: () => {
            setLocalDecisions((prev) => {
              const next = new Map(prev);
              next.delete(selectedId);
              return next;
            });
            setSelectedId(null);
          },
        },
      );
      // Suppress the decisionMap warning — it's intentionally overridden by the bulk action
      void decisionMap;
    }
  }

  function handleApplyDecisions() {
    if (!selectedId || !selectedChange) {
      return;
    }
    const decisionMap = getDecisionsForChange(selectedId);
    const editMap = localEdits.get(selectedId) ?? new Map();
    const fields: FieldDecision[] = selectedChange.fields
      .map((f) => {
        const d = decisionMap.get(f.path) ?? f.decision;
        if (d === "pending") {
          return null;
        }
        const overrideValue = editMap.get(f.path);
        return {
          path: f.path,
          decision: d as "accepted" | "rejected",
          ...(overrideValue !== undefined && { overrideValue }),
        };
      })
      .filter((x): x is FieldDecision => x !== null);

    if (fields.length === 0) {
      return;
    }

    applyChange(
      { id: selectedId, fields },
      {
        onSuccess: () => {
          setLocalDecisions((prev) => {
            const next = new Map(prev);
            next.delete(selectedId);
            return next;
          });
          setLocalEdits((prev) => {
            const next = new Map(prev);
            next.delete(selectedId);
            return next;
          });
          setSelectedId(null);
        },
      },
    );
  }

  const pendingCount = changesData?.pagination.totalResults ?? 0;

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] gap-4 -m-6 overflow-hidden">
      {/* Page header outside the two-panel layout */}
      <div className="px-6 pt-6 shrink-0">
        <PageHeader.Root>
          <PageHeader.Content>
            <PageHeader.Title>Scraped Changes</PageHeader.Title>
            <PageHeader.Description>
              {isLoadingList
                ? "Loading…"
                : `${pendingCount} ${pendingCount === 1 ? "course" : "courses"} awaiting review`}
            </PageHeader.Description>
          </PageHeader.Content>
          <PageHeader.Actions>
            <Button
              size="sm"
              variant="outline"
              disabled={changes.length === 0 || isBulkApplying}
              onClick={() => openConfirm("reject", "all")}
              className="gap-1.5 text-red-700 border-red-300 hover:bg-red-50 hover:border-red-400"
            >
              <XCircleIcon className="size-4" />
              Reject all
            </Button>
            <Button
              size="sm"
              disabled={changes.length === 0 || isBulkApplying}
              onClick={() => openConfirm("approve", "all")}
              className="gap-1.5 bg-green-600 hover:bg-green-700"
            >
              <CheckCheckIcon className="size-4" />
              Approve all
            </Button>
          </PageHeader.Actions>
        </PageHeader.Root>
      </div>

      {/* Two-panel layout */}
      <div className="flex flex-1 min-h-0 border-t border-border">
        {/* Left: course list */}
        <aside className="w-72 shrink-0 border-r border-border flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            {isLoadingList ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
                  <div key={i} className="space-y-1.5">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-1.5 w-full mt-1" />
                  </div>
                ))}
              </div>
            ) : changes.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No pending changes.
              </div>
            ) : (
              changes.map((change) => (
                <CourseChangeRow
                  key={change.id}
                  change={change}
                  localDecisions={getDecisionsForChange(change.id)}
                  isSelected={change.id === selectedId}
                  onSelect={() => setSelectedId(change.id)}
                />
              ))
            )}
          </div>
        </aside>

        {/* Right: diff panel */}
        <main className="flex-1 min-w-0 overflow-hidden">
          {isLoadingDetail && selectedId ? (
            <DiffPanelSkeleton />
          ) : selectedChange ? (
            <DiffPanel
              change={selectedChange}
              localDecisions={getDecisionsForChange(selectedId ?? "")}
              localEdits={localEdits.get(selectedId ?? "") ?? new Map()}
              onFieldDecide={(path, decision) =>
                setFieldDecision(selectedChange.id, path, decision)
              }
              onFieldEdit={(path, value) => setFieldEdit(selectedChange.id, path, value)}
              onApproveAll={() => {
                setAllFieldDecisions(selectedChange.id, "accepted");
                openConfirm("approve", "course");
              }}
              onRejectAll={() => {
                setAllFieldDecisions(selectedChange.id, "rejected");
                openConfirm("reject", "course");
              }}
              onApply={handleApplyDecisions}
              isApplying={isApplying}
            />
          ) : (
            <DiffPanelEmpty />
          )}
        </main>
      </div>

      <ChangeConfirmDialog
        open={confirmState.open}
        onOpenChange={(open) => setConfirmState((s) => ({ ...s, open }))}
        onConfirm={handleConfirm}
        action={confirmState.action}
        scope={confirmState.scope}
        isPending={isBulkApplying || isApplying}
      />
    </div>
  );
}
