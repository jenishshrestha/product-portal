import type { Product, ProductCreateInput } from "../types/product.types";
import type { ProductFormValues } from "./product.schema";

/**
 * Maps flat form values → the nested v19 ProductCreateInput shape accepted
 * by the API.  Used for both create and update paths.
 *
 * Edit pass-through:  arrays the form doesn't fully round-trip (locations,
 * fees) are merged with `existing` so we don't overwrite data the form never
 * loaded.  For create, `existing` is undefined and we build fresh arrays.
 *
 * Fields the form intentionally omits on edit (branches, intakes,
 * entryRequirements) are left out of the patch — the backend $set only
 * touches what we send.
 */
export function toProductPatch(
  values: ProductFormValues,
  existing?: Product | null,
): Partial<ProductCreateInput> {
  const existingLocations = (existing?.institution_details?.institution_locations ?? []).map(
    (loc) => ({ ...loc, country: loc.country ?? undefined }),
  );
  const primaryLocation = values.country
    ? { ...(existingLocations[0] ?? {}), country: values.country }
    : (existingLocations[0] ?? null);
  const locations = primaryLocation
    ? [primaryLocation, ...existingLocations.slice(1)]
    : existingLocations;

  const existingFees = existing?.fees_and_funding?.fees ?? [];
  const fees =
    values.fees !== undefined
      ? [
          {
            ...(existingFees[0] ?? { fee_type: "Tuition fee" }),
            value: values.fees,
            currency: values.currency,
          },
          ...existingFees.slice(1),
        ]
      : existingFees;

  return {
    status: values.status,

    institution_details: {
      institution_name: values.institution || "",
      ...(locations.length > 0 && { institution_locations: locations }),
    },

    course_details: {
      course_name: values.name,
      study_areas: values.studyAreas,

      course_level: {
        ...(values.studyLevel && { study_level: values.studyLevel }),
        ...(values.qualification && { qualification_type: values.qualification }),
      },

      ...(values.acceptsInternational && {
        available_for_international_students: values.acceptsInternational,
      }),

      course_durations: values.courseDurations.map(({ id: _id, ...d }) => ({
        ...(d.value !== undefined && { value: d.value }),
        ...(d.unit && { unit: d.unit }),
        ...(d.studyMode && { study_mode: d.studyMode }),
        ...(d.studyOption && { study_option: d.studyOption }),
        ...(d.locations && { locations: d.locations }),
      })),

      delivery_modes: values.deliveryModes.map(({ id: _id, ...m }) => ({
        ...(m.deliveryMode && { delivery_mode: m.deliveryMode }),
        ...(m.locations && {
          locations: m.locations
            .split(",")
            .map((l) => l.trim())
            .filter(Boolean),
        }),
      })),

      ...(values.deliveryNotes && { delivery_notes: values.deliveryNotes }),
      ...(values.description && { course_overview: values.description }),
    },

    fees_and_funding: {
      ...(fees.length > 0 && { fees }),
    },
  };
}
