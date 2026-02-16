"use client";

interface DevSectionInitialStateProps {
  loadingInitial: boolean;
  errorInitial: string | null;
  playersCount: number;
  realTeamsCount: number;
  apiMatchesCount: number;
}

export function DevSectionInitialState({
  loadingInitial,
  errorInitial,
  playersCount,
  realTeamsCount,
  apiMatchesCount,
}: DevSectionInitialStateProps) {
  return (
    <section className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900/50">
      {loadingInitial && (
        <p className="text-sm text-zinc-500 dark:text-zinc-500 mb-1">Loading…</p>
      )}
      {errorInitial && (
        <p className="text-sm text-red-600 dark:text-red-400 mb-1">{errorInitial}</p>
      )}
      <h2 className="text-lg font-medium mb-0">
        <strong>players</strong>: {playersCount} · <strong>realTeams</strong>: {realTeamsCount} · <strong>apiMatches</strong>: {apiMatchesCount}
      </h2>
    </section>
  );
}
