"use client";

import { useEffect } from "react";

export function SolidNavFlag() {
  useEffect(() => {
    document.body.dataset.solidNav = "1";

    return () => {
      delete document.body.dataset.solidNav;
    };
  }, []);

  return null;
}
