"use client";

import { useState } from "react";
import { createStep, type FormState } from "@/app/chains/actions";
import { StepForm } from "@/components/step-form";
import { card, h2, primaryButton } from "@/lib/ui";

// The "Steps" heading with an Add step button that opens the new-step form
// right here on the chain page instead of on a page of its own.
export function AddStepPanel({ chainId, stepCount }: { chainId: number; stepCount: number }) {
  const [open, setOpen] = useState(false);

  async function addStep(prev: FormState, formData: FormData) {
    const result = await createStep(chainId, prev, formData);
    if (!result.error) setOpen(false);
    return result;
  }

  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <h2 className={h2}>Steps</h2>
        {!open && (
          <button type="button" onClick={() => setOpen(true)} className={primaryButton}>
            Add step
          </button>
        )}
      </div>
      {open && (
        <div className={`${card} mb-3`}>
          <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-50">New step</h3>
          <StepForm
            action={addStep}
            chainId={chainId}
            position={stepCount + 1}
            stepCount={stepCount}
            submitLabel="Add step"
            onCancel={() => setOpen(false)}
          />
        </div>
      )}
    </>
  );
}
