import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteChain, deleteStep, moveStep } from "@/app/chains/actions";
import { ChainHeader } from "@/components/chain-header";
import { AddStepPanel } from "@/components/add-step-panel";
import { DeleteButton } from "@/components/delete-button";
import { DuplicateButton } from "@/components/duplicate-button";
import { EditableStep } from "@/components/editable-step";
import { PastRuns, type PastRun } from "@/components/past-runs";
import { RunForm } from "@/components/run-form";
import { StepControls } from "@/components/step-controls";
import { requireSuperadmin } from "@/lib/auth";
import { parseId, variableProblems, type Chain, type Step } from "@/lib/chain";
import { card, h2, muted, page } from "@/lib/ui";

// How many past runs to load at first, and how many more "Show older runs" adds.
const RUNS_PAGE = 10;

export default async function ChainPage({ params, searchParams }: PageProps<"/chains/[id]">) {
  const chainId = parseId((await params).id);
  if (!chainId) notFound();
  const runLimit = parseId((await searchParams).runs) ?? RUNS_PAGE;

  const { supabase } = await requireSuperadmin();
  const [{ data: chain }, { data: steps }, { data: runs, count: runCount }] = await Promise.all([
    supabase.from("prompt_chains").select("*").eq("id", chainId).maybeSingle<Chain>(),
    supabase
      .from("prompt_chain_steps")
      .select("*")
      .eq("chain_id", chainId)
      .order("step_order")
      .order("id")
      .returns<Step[]>(),
    supabase
      .from("prompt_chain_runs")
      .select(
        "id, inputs, status, error, final_output, suggestions, created_at, prompt_chain_run_steps(step_order, title, model, temperature, system_prompt, user_prompt, output, duration_ms)",
        { count: "exact" }
      )
      .eq("chain_id", chainId)
      .order("created_at", { ascending: false })
      .order("step_order", { referencedTable: "prompt_chain_run_steps" })
      .limit(runLimit)
      .returns<PastRun[]>(),
  ]);
  if (!chain) notFound();
  const stepList = steps ?? [];
  const totalRuns = runCount ?? 0;

  return (
    <div className={page}>
      <Link href="/" className={`${muted} hover:underline`}>← All chains</Link>
      <ChainHeader
        chainId={chainId}
        name={chain.name}
        description={chain.description}
        actions={
          <>
            <DuplicateButton chainId={chainId} />
            <DeleteButton action={deleteChain.bind(null, chainId)} label={chain.name} />
          </>
        }
      />

      <section className="mt-8 flex flex-col gap-3">
        <h2 className={h2}>Steps</h2>

        {stepList.length === 0 && (
          <div className={`${card} text-center ${muted}`}>
            No steps yet. A chain needs at least one step, and the last one usually outputs suggestions.
          </div>
        )}

        {stepList.length > 0 && (
          <ol className="flex flex-col">
            {stepList.map((step, index) => {
              const position = index + 1;
              const problems = variableProblems(step, position);
              return (
                <li key={step.id}>
                  {index > 0 && <StepConnector to={position} />}
                  <EditableStep
                    chainId={chainId}
                    step={step}
                    position={position}
                    stepCount={stepList.length}
                    actions={
                      <DeleteButton
                        action={deleteStep.bind(null, chainId, step.id)}
                        label={`step ${position}: ${step.title}`}
                      />
                    }
                    view={
                      <>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                              {position}
                            </span>
                            <div className="min-w-0">
                              <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">{step.title}</h3>
                              <p className={muted}>
                                {step.model}
                                {step.temperature !== null && ` · temp ${step.temperature}`}
                                {" · outputs "}
                                {step.output_type === "suggestions" ? "suggestions (JSON)" : "text"}
                              </p>
                            </div>
                          </div>
                          <StepControls
                            position={position}
                            count={stepList.length}
                            move={moveStep.bind(null, chainId, step.id)}
                          />
                        </div>

                        <p className="mt-3 line-clamp-3 whitespace-pre-wrap font-mono text-xs text-zinc-600 dark:text-zinc-400">
                          {step.user_prompt}
                        </p>

                        {problems.length > 0 && (
                          <ul className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            {problems.map((p) => <li key={p}>⚠ {p}</li>)}
                          </ul>
                        )}
                      </>
                    }
                  />
                </li>
              );
            })}
          </ol>
        )}

        <AddStepPanel chainId={chainId} stepCount={stepList.length} />
      </section>

      <section className={`${card} mt-10`}>
        <h2 className={`${h2} mb-1`}>Run this chain</h2>
        <p className={`${muted} mb-4`}>Try it with a sample Free NYC search.</p>
        <RunForm chainId={chainId} stepCount={stepList.length} />
      </section>

      <PastRuns
        chainId={chainId}
        runs={runs ?? []}
        total={totalRuns}
        showMoreHref={totalRuns > runLimit ? `?runs=${runLimit + RUNS_PAGE}` : null}
        expanded={runLimit > RUNS_PAGE}
      />
    </div>
  );
}

// The arrow between two step cards, showing that each step's output feeds the next.
function StepConnector({ to }: { to: number }) {
  return (
    <div className="flex items-center gap-3 py-1 pl-[1.85rem]" aria-hidden>
      <div className="flex flex-col items-center text-zinc-300 dark:text-zinc-600">
        <div className="h-3 w-px bg-current" />
        <span className="text-xs leading-none">▼</span>
      </div>
      <span className="text-xs text-zinc-500 dark:text-zinc-400">output passed to step {to}</span>
    </div>
  );
}
