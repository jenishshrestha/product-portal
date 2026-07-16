import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ChangesParams, FieldDecision } from "../types/changes.types";
import { changesKeys } from "./changes.queries";
import { applyChange, bulkApplyChanges, getChange, getChanges } from "./changes.service";

export function useChanges(params: ChangesParams = {}) {
  return useQuery({
    queryKey: changesKeys.list(params),
    queryFn: () => getChanges(params),
  });
}

export function useChange(id: string | null) {
  return useQuery({
    queryKey: changesKeys.detail(id ?? ""),
    queryFn: () => getChange(id ?? ""),
    enabled: !!id,
  });
}

export function useApplyChange() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, fields }: { id: string; fields: FieldDecision[] }) =>
      applyChange(id, fields),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: changesKeys.lists() });
      qc.invalidateQueries({ queryKey: changesKeys.detail(id) });
      toast.success("Decisions applied successfully.");
    },
    onError: () => {
      toast.error("Failed to apply decisions. Please try again.");
    },
  });
}

export function useBulkApplyChanges() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ changeIds, action }: { changeIds: string[]; action: "approve" | "reject" }) =>
      bulkApplyChanges(changeIds, action),
    onSuccess: (result, { action }) => {
      qc.invalidateQueries({ queryKey: changesKeys.lists() });
      const verb = action === "approve" ? "approved" : "rejected";
      if (result.failed.length === 0) {
        toast.success(`All changes ${verb}.`);
      } else {
        toast.warning(`${result.succeeded.length} ${verb}, ${result.failed.length} failed.`);
      }
    },
    onError: () => {
      toast.error("Bulk action failed. Please try again.");
    },
  });
}
