"use client";

interface DevSectionRealTeamsProps {
  realTeamsCount: number;
}

export function DevSectionRealTeams({ realTeamsCount }: DevSectionRealTeamsProps) {
  return (
    <section className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900/50">
      <h2 className="text-lg font-medium mb-0">
        Real teams loaded: <strong>{realTeamsCount}</strong>
      </h2>
    </section>
  );
}
