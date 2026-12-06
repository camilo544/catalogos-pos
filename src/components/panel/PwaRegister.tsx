"use client";

import { useEffect } from "react";

/** Registra el service worker solo dentro del panel (el catálogo público no lo usa). */
export default function PwaRegister() {
  useEffect(() => { if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);
  return null;
}
