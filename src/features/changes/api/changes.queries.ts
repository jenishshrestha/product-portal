import type { ChangesParams } from "../types/changes.types";

export const changesKeys = {
  all: ["changes"] as const,
  lists: () => [...changesKeys.all, "list"] as const,
  list: (filters: ChangesParams) => [...changesKeys.lists(), { filters }] as const,
  detail: (id: string) => [...changesKeys.all, "detail", id] as const,
};
