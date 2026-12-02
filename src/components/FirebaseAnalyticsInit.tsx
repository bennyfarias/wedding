"use client";

import { useEffect } from "react";
import { initFirebaseAnalytics } from "@/lib/firebase";

export default function FirebaseAnalyticsInit() {
  useEffect(() => {
    initFirebaseAnalytics();
  }, []);

  return null;
}
