import Link from "next/link";
import { deleteRun } from "@/app/chains/actions";
import { DeleteButton } from "@/components/delete-button";
import { describeInputs, RunSteps, StatusBadge, type RunStatus } from "@/components/run-summary";
import { SuggestionCard } from "@/components/suggestion-card";
import type { RunInputs, RunStep, Suggestion } from "@/lib/chain";
import { card, errorBox, formatDate, h2, muted, secondaryButton } from "@/lib/ui";

export type PastRun = {
  id: number;
  inputs: RunInputs;
  status: RunStatus;
  error: string | null;
  final_output: string | null;
  suggestions: Suggestion[] | null;
  created_at: string;
  prompt_chain_run_steps: RunStep[];
};

// The chain's runs, newest first, as a collapsible list at the bottom of the
// chain page. Each run expands to its suggestions and step-by-step output.
export function PastRuns({
  chainId,
  runs,
  total,
  showMoreHref,
  expanded,
}: {
  chainId: number;
  runs: PastRun[];
  total: number;
  // Link that loads more runs, or null when they're all shown.
  showMoreHref: string | null;
  // Start open, e.g. after "Show older runs" loaded more.
  expanded: boolean;
}) {
  return (
    <details className={`${card} mt-6`} open={expanded || undefined}>
      <summary className="cursor-pointer">
        <h2 className={`${h2} inline`}>Past runs ({total})</h2>
        <span className={`${muted} ml-2`}>Kept here only; they never appear in the public Explore feed.</span>
      </summary>

      {runs.length === 0 ? (
        <p className={`${muted} mt-4`}>No runs yet. Run the chain above to see its suggestions here.</p>
      ) : (
        <ol className="mt-4 flex flex-col gap-3">
          {runs.map((run) => (
            <li key={run.id}>
              <details className="rounded-xl border border-black/[.08] p-4 dark:border-white/[.1]">
                <summary className="flex cursor-pointer flex-wrap items-center gap-2">
                  <StatusBadge status={run.status} />
                  <span className={muted}>{formatDate(run.created_at)}</span>
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">{describeInputs(run.inputs)}</span>
                  {run.suggestions?.length ? (
                    <span className={muted}>
                      · {run.suggestions.length} {run.suggestions.length === 1 ? "suggestion" : "suggestions"}
                    </span>
                  ) : null}
                </summary>

                {run.error && <p className={`mt-4 ${errorBox}`}>{run.error}</p>}
                {run.suggestions?.length ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {run.suggestions.map((s, i) => <SuggestionCard key={i} suggestion={s} />)}
                  </div>
                ) : run.final_output ? (
                  <p className="mt-4 whitespace-pre-wrap rounded-lg bg-zinc-50 p-4 text-sm text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                    {run.final_output}
                  </p>
                ) : null}
                <RunSteps steps={run.prompt_chain_run_steps} />
                <div className="mt-4">
                  <DeleteButton action={deleteRun.bind(null, chainId, run.id)} label="this run" />
                </div>
              </details>
            </li>
          ))}
        </ol>
      )}

      {showMoreHref && (
        <div className="mt-4 text-center">
          <Link href={showMoreHref} scroll={false} className={secondaryButton}>
            Show older runs
          </Link>
        </div>
      )}
    </details>
  );
}
