"use client";

import { useState } from "react";
import { updateChain, type FormState } from "@/app/chains/actions";
import { ChainForm } from "@/components/chain-form";
import { card, h1, secondaryButton } from "@/lib/ui";

// The chain's name and description, with an Edit button that swaps them for
// the edit form in place. `actions` holds the other header buttons.
export function ChainHeader({
  chainId,
  name,
  description,
  actions,
}: {
  chainId: number;
  name: string;
  description: string | null;
  actions: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);

  async function save(prev: FormState, formData: FormData) {
    const result = await updateChain(chainId, prev, formData);
    if (!result.error) setEditing(false);
    return result;
  }

  if (editing) {
    return (
      <div className={`${card} mt-2`}>
        <ChainForm
          action={save}
          defaults={{ name, description }}
          submitLabel="Save"
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>{name}</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setEditing(true)} className={secondaryButton}>
            Edit
          </button>
          {actions}
        </div>
      </div>
      {description && <p className="mt-1 text-zinc-700 dark:text-zinc-300">{description}</p>}
    </>
  );
}
