import { ChangesPage } from "@features/changes";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/changes/")({
  component: ChangesPage,
});
