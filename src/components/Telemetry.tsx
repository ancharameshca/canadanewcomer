"use client";

import { useEffect } from "react";
import { trackLanding } from "@/lib/telemetry";

/** Counts one anonymous `landing` per browser session. Renders nothing. */
export default function Telemetry() {
  useEffect(() => {
    trackLanding();
  }, []);
  return null;
}
