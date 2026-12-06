import { initOrbit } from "orbit-observability";

export function register() {
  const dsn = process.env.ORBIT_DSN;
  if (!dsn) return;
  initOrbit({
    dsn,
    environment: process.env.NODE_ENV || "production",
  });
}
