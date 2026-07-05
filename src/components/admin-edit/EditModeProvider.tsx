"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";

import { createClient } from "@/lib/supabase/client";

type EditModeContextValue = {
  ready: boolean;
  canEditSettings: boolean;
  canEditContent: boolean;
  editMode: boolean;
  setEditMode: (value: boolean) => void;
};

const STORAGE_KEY = "sanad:inline-edit-mode";

const fallbackContext: EditModeContextValue = {
  ready: false,
  canEditSettings: false,
  canEditContent: false,
  editMode: false,
  setEditMode: () => {},
};

const EditModeContext = createContext<EditModeContextValue>(fallbackContext);

type EditModeProviderProps = {
  children: ReactNode;
};

export function EditModeProvider({ children }: EditModeProviderProps) {
  const t = useTranslations("Admin.inlineEdit");
  const [ready, setReady] = useState(false);
  const [canEditSettings, setCanEditSettings] = useState(false);
  const [canEditContent, setCanEditContent] = useState(false);
  const [editMode, setEditModeState] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function detectCapabilities() {
      try {
        let storedEditMode = false;
        try {
          storedEditMode = window.localStorage.getItem(STORAGE_KEY) === "true";
        } catch {
          storedEditMode = false;
        }

        const supabase = createClient();
        const { data: sessionData } = await supabase.auth.getSession();

        if (!sessionData.session) {
          if (mounted) {
            setCanEditSettings(false);
            setCanEditContent(false);
            setEditModeState(false);
          }
          return;
        }

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("role,is_active")
          .eq("id", sessionData.session.user.id)
          .single();

        if (error) {
          console.error("[EditModeProvider] Could not read profile:", error.message);
        }

        const isActive = profile?.is_active === true;
        const role = profile?.role;
        const nextCanEditSettings = isActive && role === "admin";
        const nextCanEditContent =
          isActive && (role === "admin" || role === "editor");

        if (mounted) {
          setCanEditSettings(nextCanEditSettings);
          setCanEditContent(nextCanEditContent);
          setEditModeState(
            storedEditMode && (nextCanEditSettings || nextCanEditContent),
          );
        }
      } catch (error) {
        console.error("[EditModeProvider] Capability detection failed:", error);
        if (mounted) {
          setCanEditSettings(false);
          setCanEditContent(false);
          setEditModeState(false);
        }
      } finally {
        if (mounted) {
          setReady(true);
        }
      }
    }

    void detectCapabilities();

    return () => {
      mounted = false;
    };
  }, []);

  const setEditMode = useCallback((value: boolean) => {
    setEditModeState(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value ? "true" : "false");
    } catch {
      // localStorage may be unavailable in private or restricted browser modes.
    }
  }, []);

  const contextValue = useMemo(
    () => ({
      ready,
      canEditSettings,
      canEditContent,
      editMode,
      setEditMode,
    }),
    [ready, canEditSettings, canEditContent, editMode, setEditMode],
  );

  const canShowToggle = canEditSettings || canEditContent;

  return (
    <EditModeContext.Provider value={contextValue}>
      {children}
      {canShowToggle ? (
        <button
          type="button"
          className={`admin-edit-toggle${editMode ? " is-active" : ""}`}
          aria-pressed={editMode}
          onClick={() => setEditMode(!editMode)}
        >
          {editMode ? t("exit") : t("toggle")}
        </button>
      ) : null}
    </EditModeContext.Provider>
  );
}

export function useEditMode() {
  return useContext(EditModeContext);
}
