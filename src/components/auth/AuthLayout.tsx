"use client";

import * as React from "react";
import dynamic from "next/dynamic";

const ModelCanvas = dynamic(() => import("./ModelCanvas"), { ssr: false });

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-black to-black">
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-80 mix-blend-screen pointer-events-auto">
        <ModelCanvas />
      </div>

      <div className="absolute top-8 left-8 z-20 flex items-center text-xl font-bold gap-2 text-white/90 drop-shadow-md">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-600/30">
          O
        </div>
        Orbit Cloud
      </div>

      <div className="relative z-10 w-full max-w-md p-8 bg-background/40 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl shadow-black/50 mx-4">
        {children}
      </div>
    </div>
  );
}
