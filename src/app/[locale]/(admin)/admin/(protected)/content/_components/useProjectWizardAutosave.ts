"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { updateProjectWizardDraft } from "@/lib/content/actions";
import type { ProjectWizardPatch } from "@/lib/content/project-wizard-patch";

const AUTOSAVE_DELAY_MS = 800;
const AUTOSAVE_RETRY_DELAYS_MS = [350, 800, 1_600] as const;

type SaveStatus = "saving" | "saved" | "unsaved";

export function useProjectWizardAutosave(projectId: string) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const statusRef = useRef<SaveStatus>("saved");
  const dirtyFieldsRef = useRef(new Map<string, string>());
  const savingRef = useRef(false);
  const activeSaveRef = useRef<Promise<boolean> | null>(null);
  const mountedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const flushRef = useRef<() => void>(() => undefined);

  const setSaveStatus = useCallback((nextStatus: SaveStatus) => {
    statusRef.current = nextStatus;
    if (mountedRef.current) setStatus(nextStatus);
  }, []);

  const clearScheduledSave = useCallback(() => {
    if (timerRef.current === null) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const scheduleSave = useCallback(
    (delay: number) => {
      clearScheduledSave();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        flushRef.current();
      }, delay);
    },
    [clearScheduledSave],
  );

  const saveQueuedFields = useCallback(async () => {
    if (savingRef.current || dirtyFieldsRef.current.size === 0) return;

    clearScheduledSave();
    const batch = takeQueuedFields(dirtyFieldsRef.current);
    savingRef.current = true;
    setSaveStatus("saving");

    const activeSave = saveWithRetries(projectId, batch);
    activeSaveRef.current = activeSave;
    const saved = await activeSave;
    activeSaveRef.current = null;
    savingRef.current = false;

    if (saved) {
      if (dirtyFieldsRef.current.size === 0 && timerRef.current === null) {
        setSaveStatus("saved");
      } else if (timerRef.current === null) {
        scheduleSave(0);
      }
      return;
    }

    const hasNewerChanges = dirtyFieldsRef.current.size > 0;
    restoreFailedFields(dirtyFieldsRef.current, batch);
    if (hasNewerChanges) {
      setSaveStatus("saving");
      if (timerRef.current === null) scheduleSave(0);
      return;
    }

    setSaveStatus("unsaved");
  }, [clearScheduledSave, projectId, scheduleSave, setSaveStatus]);

  useEffect(() => {
    flushRef.current = () => {
      void saveQueuedFields();
    };
  }, [saveQueuedFields]);

  const isSafeToLeave = useCallback(
    () =>
      statusRef.current === "saved" &&
      !savingRef.current &&
      dirtyFieldsRef.current.size === 0 &&
      timerRef.current === null,
    [],
  );

  const saveBeforeLeaving = useCallback(async () => {
    clearScheduledSave();

    while (activeSaveRef.current || dirtyFieldsRef.current.size > 0) {
      if (activeSaveRef.current) {
        await activeSaveRef.current;
      } else {
        await saveQueuedFields();
      }
      if (statusRef.current === "unsaved") return false;
    }

    return isSafeToLeave();
  }, [clearScheduledSave, isSafeToLeave, saveQueuedFields]);

  const markFieldDirty = useCallback(
    (name: string, nextValue: string) => {
      dirtyFieldsRef.current.set(name, nextValue);
      setSaveStatus("saving");
    },
    [setSaveStatus],
  );

  const queueTextFieldChange = useCallback(
    (name: string, nextValue: string) => {
      markFieldDirty(name, nextValue);
      scheduleSave(AUTOSAVE_DELAY_MS);
    },
    [markFieldDirty, scheduleSave],
  );

  const saveDiscreteFieldChange = useCallback(
    (name: string, nextValue: string) => {
      markFieldDirty(name, nextValue);
      clearScheduledSave();
      flushRef.current();
    },
    [clearScheduledSave, markFieldDirty],
  );

  useEffect(() => {
    mountedRef.current = true;

    function preventUnsafeUnload(event: BeforeUnloadEvent) {
      if (isSafeToLeave()) return;
      event.preventDefault();
      event.returnValue = "";
    }

    function flushWhenHidden() {
      if (document.visibilityState !== "hidden" || isSafeToLeave()) return;
      clearScheduledSave();
      flushRef.current();
    }

    window.addEventListener("beforeunload", preventUnsafeUnload);
    document.addEventListener("visibilitychange", flushWhenHidden);

    return () => {
      const shouldFlush = !isSafeToLeave();
      mountedRef.current = false;
      clearScheduledSave();
      if (shouldFlush) flushRef.current();
      window.removeEventListener("beforeunload", preventUnsafeUnload);
      document.removeEventListener("visibilitychange", flushWhenHidden);
    };
  }, [clearScheduledSave, isSafeToLeave]);

  return {
    isSafeToLeave,
    queueTextFieldChange,
    saveBeforeLeaving,
    saveDiscreteFieldChange,
    status,
  };
}

function takeQueuedFields(dirtyFields: Map<string, string>) {
  const queuedPatch = Object.fromEntries(dirtyFields) as ProjectWizardPatch;
  dirtyFields.clear();
  return queuedPatch;
}

function restoreFailedFields(
  dirtyFields: Map<string, string>,
  failedPatch: ProjectWizardPatch,
) {
  for (const [name, failedValue] of Object.entries(failedPatch)) {
    if (!dirtyFields.has(name)) dirtyFields.set(name, failedValue);
  }
}

async function saveWithRetries(
  projectId: string,
  partial: ProjectWizardPatch,
) {
  for (let attempt = 0; attempt <= AUTOSAVE_RETRY_DELAYS_MS.length; attempt += 1) {
    try {
      const saveOutcome = await updateProjectWizardDraft(projectId, partial);
      if (saveOutcome.ok) return true;
    } catch {
      // A rejected transport call is recoverable here: retry, then mark the batch unsaved.
    }

    const retryDelay = AUTOSAVE_RETRY_DELAYS_MS[attempt];
    if (retryDelay !== undefined) await waitForRetry(retryDelay);
  }

  return false;
}

function waitForRetry(milliseconds: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}
