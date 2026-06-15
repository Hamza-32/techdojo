"use client";

import { useEffect, useState } from "react";
import AuthPanel from "@/components/AuthPanel";
import EditorShell from "@/components/EditorShell";
import type { PublicUser } from "@/lib/types";

export default function AuthGate() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetch("/api/auth/me")
      .then(async (response) => {
        if (!active) return;
        if (!response.ok) {
          setUser(null);
          return;
        }
        const data = (await response.json()) as { user: PublicUser };
        setUser(data.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <main className="loading-screen">Loading workspace...</main>;
  }

  if (!user) {
    return <AuthPanel onAuthenticated={setUser} />;
  }

  return <EditorShell user={user} onSignOut={() => setUser(null)} />;
}
