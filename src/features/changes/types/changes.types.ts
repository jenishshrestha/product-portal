export type ChangeDecision = "pending" | "accepted" | "rejected";
export type ChangeStatus = "pending" | "applied";

export interface FieldChange {
  path: string;
  label: string;
  section: string;
  oldValue: unknown;
  newValue: unknown;
  decision: ChangeDecision;
}

export interface ProductChange {
  id: string;
  productId: string;
  scrapedAt: string;
  status: ChangeStatus;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  courseName: string;
  institutionName: string;
  fields: FieldChange[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedChanges {
  data: ProductChange[];
  pagination: {
    page: number;
    limit: number;
    totalPages: number;
    totalResults: number;
  };
}

export interface ChangesParams {
  page?: number;
  limit?: number;
  status?: ChangeStatus;
}

export interface FieldDecision {
  path: string;
  decision: "accepted" | "rejected";
  overrideValue?: unknown;
}
