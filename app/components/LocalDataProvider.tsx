"use client";

import { useEffect, useState } from "react";
import { ensureLocalDatabase } from "@/lib/local-db/store";

export default function LocalDataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    ensureLocalDatabase();
    setReady(true);
  }, []);

  if (!ready) {
    return null;
  }

  return <>{children}</>;
}
