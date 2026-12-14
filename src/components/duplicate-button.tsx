"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { duplicateChain } from "@/app/chains/actions";
import { secondaryButton } from "@/lib/ui";

// Copies the chain but stays on this page, then offers a link to the copy.
export function DuplicateButton({ chainId }: { chainId: number }) {
  const [pending, startTransition] = useTransition();
  const [copy, setCopy] = useState<{ id: number; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function duplicate() {
    setError(null);
    startTransition(async () => {
      try {
        setCopy(await duplicateChain(chainId));
      } catch {
        setError("Couldn't copy the chain.");
      }
    });
  }

  return (
    <div className="flex items-center gap-2">
      {copy && (
        <span className="text-sm text-zinc-600 dark:text-zinc-400">
          Copy created:{" "}
          <Link href={`/chains/${copy.id}`} className="font-medium underline">
            {copy.name}
          </Link>
        </span>
      )}
      {error && <span className="text-sm text-red-700 dark:text-red-300">{error}</span>}
      <button type="button" onClick={duplicate} disabled={pending} className={secondaryButton}>
        {pending ? "Duplicating…" : "Duplicate"}
      </button>
    </div>
  );
}
