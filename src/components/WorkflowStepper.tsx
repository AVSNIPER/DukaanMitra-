import { Check } from 'lucide-react';
import type { WorkflowStage } from '../types';

const STAGES: Array<{ key: WorkflowStage; label: string }> = [
  { key: 'UNDERSTAND', label: 'Understand' },
  { key: 'VALIDATE', label: 'Validate' },
  { key: 'CONFIRM', label: 'Confirm' },
  { key: 'SAVE', label: 'Save' },
  { key: 'VERIFY', label: 'Verify' },
];

export function WorkflowStepper({ stage }: { stage: WorkflowStage }) {
  const activeIdx =
    stage === 'IDLE'
      ? -1
      : stage === 'UNDERSTAND'
        ? 0
        : stage === 'VALIDATE'
          ? 1
          : stage === 'CONFIRM'
            ? 2
            : stage === 'SAVE'
              ? 3
              : 4;

  return (
    <div className="flex items-center justify-between gap-1 rounded-xl bg-[#E8F3EE] px-3 py-2 overflow-x-auto">
      {STAGES.map((item, idx) => {
        const done = idx < activeIdx;
        const active = idx === activeIdx;
        return (
          <div key={item.key} className="flex items-center gap-1.5 shrink-0">
            <span
              className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                done
                  ? 'bg-[#157A3E] text-white'
                  : active
                    ? 'bg-[#0E4D3B] text-white'
                    : 'bg-[#D6D3C9] text-[#535D57]'
              }`}
            >
              {done ? <Check className="h-3 w-3" /> : idx + 1}
            </span>
            <span
              className={`text-xs whitespace-nowrap ${
                done || active ? 'font-semibold text-[#0E4D3B]' : 'text-[#7B857F]'
              }`}
            >
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
