"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AddressAutocomplete, type SelectedAddress } from "@/components/address-autocomplete";
import { SuggestionCard } from "@/components/suggestion-card";
import type { Suggestion } from "@/lib/chain";
import { ACTIVITY_TYPES, SEARCHABLE_NEIGHBORHOODS, TIMES_OF_DAY } from "@/lib/explore-constants";
import { errorBox, input, label, muted, primaryButton, secondaryButton } from "@/lib/ui";

// The latest run's outcome, shown under the form.
type RunResult = {
  runId: number | null;
  suggestions: Suggestion[] | null;
  finalOutput: string | null;
  error: string | null;
};

export function RunForm({ chainId, stepCount }: { chainId: number; stepCount: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [startingPoint, setStartingPoint] = useState<SelectedAddress | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (!startingPoint) {
      setError("Pick a starting point from the address suggestions.");
      return;
    }
    setPending(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch(`/api/chains/${chainId}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startingPoint: startingPoint.displayName,
          startingLat: startingPoint.lat,
          startingLon: startingPoint.lon,
          activityType: form.get("activityType"),
          timeOfDay: form.get("timeOfDay"),
          maxTravelMinutes: Number(form.get("maxTravelMinutes")),
          neighborhood: form.get("neighborhood") || null,
        }),
      });
      const body = await response.json().catch(() => ({}));
      // A run that got as far as starting is saved even if it failed, so it
      // gets a link to its step-by-step output: earlier steps help debugging.
      if (body.runId) {
        setResult({
          runId: body.runId,
          suggestions: body.suggestions ?? null,
          finalOutput: body.finalOutput ?? null,
          error: response.ok ? null : body.error ?? `The run failed (${response.status}).`,
        });
        router.refresh(); // updates the Past runs count
      } else {
        setError(body.error ?? `The run failed (${response.status}).`);
      }
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="startingPoint" className={label}>Starting point</label>
        <AddressAutocomplete id="startingPoint" value={startingPoint} onChange={setStartingPoint} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="activityType" className={label}>Activity type</label>
          <select id="activityType" name="activityType" className={input}>
            {ACTIVITY_TYPES.map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="timeOfDay" className={label}>Time of day</label>
          <select id="timeOfDay" name="timeOfDay" className={input} defaultValue="Afternoon">
            {TIMES_OF_DAY.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="maxTravelMinutes" className={label}>Max travel (minutes)</label>
          <input
            id="maxTravelMinutes"
            name="maxTravelMinutes"
            type="number"
            min={1}
            max={180}
            defaultValue={45}
            required
            className={input}
          />
        </div>
        <div>
          <label htmlFor="neighborhood" className={label}>Neighborhood</label>
          <select id="neighborhood" name="neighborhood" className={input} defaultValue="">
            <option value="">Any neighborhood</option>
            {SEARCHABLE_NEIGHBORHOODS.map((n) => <option key={n}>{n}</option>)}
          </select>
        </div>
      </div>
      {error && <p className={errorBox}>{error}</p>}
      <div className="flex items-center gap-3">
        <button disabled={pending || stepCount === 0} className={primaryButton}>
          {pending ? "Running…" : "Generate suggestions"}
        </button>
        {pending && (
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            Running {stepCount} {stepCount === 1 ? "step" : "steps"}, this can take a minute.
          </span>
        )}
        {stepCount === 0 && (
          <span className="text-sm text-zinc-500 dark:text-zinc-400">Add a step first.</span>
        )}
      </div>
      {result && <RunResultView chainId={chainId} result={result} />}
    </form>
  );
}

function RunResultView({ chainId, result }: { chainId: number; result: RunResult }) {
  return (
    <div className="mt-2 border-t border-black/[.08] pt-5 dark:border-white/[.1]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
          {result.error ? "Run failed" : "Results"}
        </h3>
        {result.runId && (
          <Link href={`/chains/${chainId}/runs/${result.runId}`} className={secondaryButton}>
            Step-by-step output
          </Link>
        )}
      </div>
      {result.error && <p className={errorBox}>{result.error}</p>}
      {result.suggestions?.length ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {result.suggestions.map((s, i) => <SuggestionCard key={i} suggestion={s} />)}
        </div>
      ) : result.finalOutput ? (
        <>
          <p className={`${muted} mb-2`}>The last step outputs text, so here is what it wrote:</p>
          <p className="whitespace-pre-wrap rounded-lg bg-zinc-50 p-4 text-sm text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
            {result.finalOutput}
          </p>
        </>
      ) : null}
    </div>
  );
}
