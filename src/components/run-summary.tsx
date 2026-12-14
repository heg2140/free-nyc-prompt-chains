import type { RunInputs, RunStep } from "@/lib/chain";
import { muted } from "@/lib/ui";

export type RunStatus = "running" | "succeeded" | "failed";

export function StatusBadge({ status }: { status: RunStatus }) {
  const styles = {
    succeeded: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    failed: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
    running: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  }[status];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${styles}`}>{status}</span>;
}

export function describeInputs(inputs: RunInputs) {
  return `${inputs.activityType} · ${inputs.timeOfDay} · ≤${inputs.maxTravelMinutes} min from ${inputs.startingPoint}${
    inputs.neighborhood ? ` · ${inputs.neighborhood}` : ""
  }`;
}

// A "Show steps" toggle that expands each step's prompt and output.
export function RunSteps({ steps }: { steps: RunStep[] }) {
  if (!steps.length) return null;
  return (
    <details className="mt-4">
      <summary className={`${muted} cursor-pointer font-medium`}>Show steps ({steps.length})</summary>
      <ol className="mt-3 flex flex-col gap-3">
        {steps.map((step) => (
          <li
            key={step.step_order}
            className="rounded-xl border border-black/[.08] p-4 dark:border-white/[.1]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-semibold text-zinc-900 dark:text-zinc-50">
                {step.step_order}. {step.title}
              </h4>
              <span className={muted}>
                {step.model}
                {step.temperature !== null && ` · temp ${step.temperature}`}
                {step.duration_ms !== null && ` · ${(step.duration_ms / 1000).toFixed(1)}s`}
              </span>
            </div>
            <details className="mt-3">
              <summary className={`${muted} cursor-pointer`}>Prompt sent</summary>
              {step.system_prompt && (
                <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-zinc-100 p-3 font-mono text-xs text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                  <span className="font-semibold">System: </span>{step.system_prompt}
                </pre>
              )}
              <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-zinc-100 p-3 font-mono text-xs text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                {step.user_prompt}
              </pre>
            </details>
            <p className={`${muted} mt-3 mb-1`}>Output</p>
            {step.output === null ? (
              <p className="text-sm text-red-700 dark:text-red-300">No output (this step failed).</p>
            ) : (
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg border border-black/[.08] p-3 text-sm text-zinc-800 dark:border-white/[.1] dark:text-zinc-200">
                {step.output}
              </pre>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
