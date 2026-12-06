"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/authStore";
import {
  getErrorMessage,
  isPublicBrowserHostname,
  orbitApi,
  OrbitApiError,
} from "@/lib/orbit-api";
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  RefreshCw,
  Shield,
  UserPlus,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { setSession, setAuthStatus, clearSession } = useAuthStore();

  const [statusLoading, setStatusLoading] = React.useState(true);
  const [statusError, setStatusError] = React.useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = React.useState(false);
  const [publicWarning, setPublicWarning] = React.useState(false);

  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [lockoutSeconds, setLockoutSeconds] = React.useState<number>(0);

  const loadStatus = React.useCallback(async (signal?: AbortSignal) => {
    setStatusLoading(true);
    setStatusError(null);
    try {
      const status = await orbitApi.auth.status(signal);
      if (signal?.aborted) return;
      setAuthStatus(status);
      setNeedsSetup(Boolean(status.needsSetup));
      const browserPublic =
        typeof window !== "undefined" &&
        isPublicBrowserHostname(window.location.hostname);
      setPublicWarning(Boolean(status.publicHostWarning || browserPublic));

      if (!status.needsSetup) {
        try {
          const me = await orbitApi.auth.me(signal, true);
          if (signal?.aborted) return;
          setSession(me);
          router.replace("/");
          return;
        } catch (meErr) {
          if (meErr instanceof OrbitApiError && meErr.status === 401) {
            clearSession();
          }
        }
      }
    } catch (err) {
      if (signal?.aborted) return;
      setStatusError(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) setStatusLoading(false);
    }
  }, [clearSession, router, setAuthStatus, setSession]);

  React.useEffect(() => {
    const controller = new AbortController();
    loadStatus(controller.signal);
    return () => controller.abort();
  }, [loadStatus]);

  React.useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;
    setError(null);

    const trimmedUser = username.trim();
    if (!trimmedUser) {
      setError("Username is required.");
      return;
    }

    if (needsSetup) {
      if (password.length < 10) {
        setError("Admin password must be at least 10 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const session = needsSetup
        ? await orbitApi.auth.setup({ username: trimmedUser, password })
        : await orbitApi.auth.login({ username: trimmedUser, password });

      setSession(session);
      router.replace("/");
    } catch (err) {
      if (err instanceof OrbitApiError && err.status === 429) {
        const retrySec = err.retryAfterSeconds ?? 60;
        setLockoutSeconds(retrySec);
        setError(
          `${err.reason || "Too many attempts."} Try again in ${retrySec}s.`
        );
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="mx-auto flex w-full flex-col justify-center">
        <div className="flex flex-col space-y-2 text-center mb-6">
          {needsSetup ? (
            <UserPlus className="w-11 h-11 text-indigo-400 mx-auto mb-1" />
          ) : (
            <Fingerprint className="w-11 h-11 text-indigo-400 mx-auto mb-1" />
          )}
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {needsSetup ? "Initial Admin Setup" : "Sign in to Orbit"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {needsSetup
              ? "Create the local administrator account for this Orbit node."
              : "Local-mode authentication via HttpOnly session cookie."}
          </p>
        </div>

        {publicWarning && (
          <div className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong>Public hostname warning:</strong> This portal is accessed
              from a public hostname. Keep the admin portal bound to localhost or
              your private LAN only.
            </div>
          </div>
        )}

        {statusLoading ? (
          <div className="py-10 flex flex-col items-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
            <span>Checking Orbit node status...</span>
          </div>
        ) : statusError ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {statusError}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => loadStatus()}
              className="w-full gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Connection
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/15 p-3 text-sm text-red-300 border border-destructive/30">
                {error}
                {lockoutSeconds > 0 && (
                  <div className="mt-1 font-mono text-xs text-amber-300">
                    Locked out: retry available in {lockoutSeconds}s
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label
                htmlFor="username"
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Admin Username
              </Label>
              <Input
                id="username"
                type="text"
                placeholder="admin"
                autoComplete="username"
                disabled={isSubmitting || lockoutSeconds > 0}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="bg-black/50 border-white/10 text-white h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  autoComplete={needsSetup ? "new-password" : "current-password"}
                  disabled={isSubmitting || lockoutSeconds > 0}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-black/50 border-white/10 text-white h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {needsSetup && (
              <div className="space-y-2">
                <Label
                  htmlFor="confirm-password"
                  className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Confirm Password
                </Label>
                <Input
                  id="confirm-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="bg-black/50 border-white/10 text-white h-11"
                />
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting || lockoutSeconds > 0}
              className="w-full h-11 bg-white hover:bg-zinc-200 text-black font-semibold"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : lockoutSeconds > 0 ? (
                `Locked (${lockoutSeconds}s)`
              ) : (
                <>
                  {needsSetup ? "Create Admin Account" : "Sign In"}
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>

            <div className="pt-2 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/60 border border-white/5 text-xs text-zinc-400">
                <Shield className="w-3.5 h-3.5" />
                Local-only HttpOnly Session
              </div>
            </div>
          </form>
        )}
      </div>
    </AuthLayout>
  );
}
