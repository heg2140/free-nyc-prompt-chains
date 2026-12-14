"use client";

import { useState } from "react";
import { updateStep, type FormState } from "@/app/chains/actions";
import { StepForm } from "@/components/step-form";
import type { Step } from "@/lib/chain";
import { card, secondaryButton } from "@/lib/ui";

// One step's card on the chain page. Edit swaps the card's contents for the
// step form in place; saving or cancelling swaps them back.
export function EditableStep({
  chainId,
  step,
  position,
  stepCount,
  view,
  actions,
}: {
  chainId: number;
  step: Step;
  position: number;
  stepCount: number;
  // The read-only summary of the step.
  view: React.ReactNode;
  // Buttons shown after Edit, such as Delete.
  actions: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);

  async function save(prev: FormState, formData: FormData) {
    const result = await updateStep(chainId, step.id, prev, formData);
    if (!result.error) setEditing(false);
    return result;
  }

  if (editing) {
    return (
      <div className={card}>
        <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-50">
          Editing step {position}: {step.title}
        </h3>
        <StepForm
          action={save}
          chainId={chainId}
          defaults={step}
          position={position}
          stepCount={stepCount}
          submitLabel="Save step"
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className={card}>
      {view}
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => setEditing(true)} className={secondaryButton}>
          Edit
        </button>
        {actions}
      </div>
    </div>
  );
}
