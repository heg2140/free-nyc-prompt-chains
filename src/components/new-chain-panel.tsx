"use client";

import { useState } from "react";
import { createChain } from "@/app/chains/actions";
import { ChainForm } from "@/components/chain-form";
import { card, h1, h2, muted, primaryButton } from "@/lib/ui";

// The home page heading with a New chain button that opens the form in place.
// Creating a chain goes to its page, so the form only needs closing on Cancel.
export function NewChainPanel() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>Prompt chains</h1>
        {!open && (
          <button type="button" onClick={() => setOpen(true)} className={primaryButton}>
            + New chain
          </button>
        )}
      </div>
      <p className={`mt-1 ${muted}`}>
        Each chain turns a Free NYC search into suggestions, one model call per step.
      </p>
      {open && (
        <div className={`${card} mt-6`}>
          <h2 className={`${h2} mb-4`}>New chain</h2>
          <ChainForm action={createChain} submitLabel="Create chain" onCancel={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}
