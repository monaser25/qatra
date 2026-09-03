export function hasQueuedFields(
  dirtyFields: Map<string, string>,
  heldFields: Set<string>,
) {
  for (const fieldName of dirtyFields.keys()) {
    if (!heldFields.has(fieldName)) return true;
  }
  return false;
}

export function takeQueuedFields<FieldName extends string>(
  dirtyFields: Map<string, string>,
  heldFields: Set<string>,
): Partial<Record<FieldName, string>> {
  const queuedEntries: [string, string][] = [];
  for (const [fieldName, fieldValue] of dirtyFields) {
    if (heldFields.has(fieldName)) continue;
    queuedEntries.push([fieldName, fieldValue]);
    dirtyFields.delete(fieldName);
  }
  return Object.fromEntries(queuedEntries) as Partial<
    Record<FieldName, string>
  >;
}

export function restoreHeldFields<FieldName extends string>(
  dirtyFields: Map<string, string>,
  heldFields: Set<string>,
  savedPatch: Partial<Record<FieldName, string>>,
  heldBack: readonly FieldName[],
) {
  for (const fieldName of heldBack) {
    const heldValue = savedPatch[fieldName];
    if (heldValue === undefined || dirtyFields.has(fieldName)) continue;
    dirtyFields.set(fieldName, heldValue);
    heldFields.add(fieldName);
  }
}

export function restoreFailedFields<FieldName extends string>(
  dirtyFields: Map<string, string>,
  failedPatch: Partial<Record<FieldName, string>>,
) {
  const failedEntries = Object.entries(failedPatch) as [string, string][];
  for (const [fieldName, failedValue] of failedEntries) {
    if (!dirtyFields.has(fieldName)) dirtyFields.set(fieldName, failedValue);
  }
}
