import { apiFetch, unwrap } from "@shared/lib/dal";
import type {
  ChangesParams,
  FieldDecision,
  PaginatedChanges,
  ProductChange,
} from "../types/changes.types";

interface EnvelopeSingle<T> {
  data: T;
}

export async function getChanges(params: ChangesParams = {}): Promise<PaginatedChanges> {
  return unwrap(
    apiFetch<PaginatedChanges>({ key: "changes.list", path: "/api/v1/changes" }, { query: params }),
  );
}

export async function getChange(id: string): Promise<ProductChange> {
  const envelope = await unwrap(
    apiFetch<EnvelopeSingle<ProductChange>>(
      { key: "changes.get", path: "/api/v1/changes/{id}" },
      { pathParams: { id } },
    ),
  );
  return envelope.data;
}

export async function applyChange(id: string, fields: FieldDecision[]): Promise<ProductChange> {
  const envelope = await unwrap(
    apiFetch<EnvelopeSingle<ProductChange>, { fields: FieldDecision[] }>(
      { key: "changes.apply", path: "/api/v1/changes/{id}", method: "PATCH" },
      { pathParams: { id }, body: { fields } },
    ),
  );
  return envelope.data;
}

export async function bulkApplyChanges(
  changeIds: string[],
  action: "approve" | "reject",
): Promise<{
  succeeded: Array<{ index: number; id: string }>;
  failed: Array<{ index: number; id: string; error: string }>;
}> {
  const envelope = await unwrap(
    apiFetch<
      {
        data: {
          succeeded: Array<{ index: number; id: string }>;
          failed: Array<{ index: number; id: string; error: string }>;
        };
      },
      { changeIds: string[]; action: "approve" | "reject" }
    >(
      { key: "changes.bulkApply", path: "/api/v1/changes/bulk-action", method: "POST" },
      { body: { changeIds, action } },
    ),
  );
  return envelope.data;
}
