import Link from "next/link";
import { NewChainPanel } from "@/components/new-chain-panel";
import { requireSuperadmin } from "@/lib/auth";
import { card, errorBox, formatDate, h2, muted, page } from "@/lib/ui";

export default async function ChainsPage() {
  const { supabase } = await requireSuperadmin();
  const { data: chains, error } = await supabase
    .from("prompt_chains")
    .select("id, name, description, updated_at, prompt_chain_steps(count), prompt_chain_runs(count)")
    .order("updated_at", { ascending: false });

  return (
    <div className={page}>
      <NewChainPanel />

      {error && (
        <p className={`mt-6 ${errorBox}`}>
          Couldn&apos;t load chains: {error.message}. Has supabase/prompt-chains-setup.sql been run?
        </p>
      )}

      {chains?.length === 0 && <p className={`mt-6 ${muted}`}>No chains yet. Create one to get started.</p>}
      <section className="mt-6 grid gap-3 lg:grid-cols-2">
        {chains?.map((chain) => {
          const steps = (chain.prompt_chain_steps as { count: number }[])[0]?.count ?? 0;
          const runs = (chain.prompt_chain_runs as { count: number }[])[0]?.count ?? 0;
          return (
            <Link
              key={chain.id}
              href={`/chains/${chain.id}`}
              className={`${card} block transition-colors hover:border-zinc-400 dark:hover:border-zinc-600`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className={h2}>{chain.name}</h2>
                <span className={muted}>Updated {formatDate(chain.updated_at)}</span>
              </div>
              {chain.description && (
                <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{chain.description}</p>
              )}
              <p className={`mt-3 ${muted}`}>
                {steps} {steps === 1 ? "step" : "steps"} · {runs} {runs === 1 ? "run" : "runs"}
              </p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
