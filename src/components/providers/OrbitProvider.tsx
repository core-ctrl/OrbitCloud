"use client";

import React from "react";
import { initOrbit, OrbitErrorBoundary } from "orbit-observability";

const publicDsn = process.env.NEXT_PUBLIC_ORBIT_DSN;
const publicEndpoint = process.env.NEXT_PUBLIC_ORBIT_ENDPOINT;

if (publicDsn && publicEndpoint) {
  initOrbit({
    dsn: publicDsn,
    endpoint: publicEndpoint,
    environment: process.env.NODE_ENV || "production",
  });
}

export function OrbitProvider({ children }: { children: React.ReactNode }) {
  return <OrbitErrorBoundary>{children}</OrbitErrorBoundary>;
}
