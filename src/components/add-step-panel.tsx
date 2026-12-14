"use client";

import { useState } from "react";
import { createStep, type FormState } from "@/app/chains/actions";
import { StepForm } from "@/components/step-form";
import { card, primaryButton } from "@/lib/ui";

// An Add step button under the step list that opens the new-step form in its
// place, so the form appears where the step will land by default.
export function AddStepPanel({ chainId, stepCount }: { chainId: number; stepCount: number }) {
  const [open, setOpen] = useState(false);

  async function addStep(prev: FormState, formData: FormData) {
    const result = await createStep(chainId, prev, formData);
    if (!result.error) setOpen(false);
    return result;
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={`${primaryButton} self-start`}>
        + Add step
      </button>
    );
  }

  return (
    <div className={card}>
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
  );
}
