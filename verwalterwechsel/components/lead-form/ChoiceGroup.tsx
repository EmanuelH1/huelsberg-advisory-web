import type { ComponentType } from "react";
import type { Option, ServiceId } from "@/lib/lead-options";
import { BuildingIcon, CheckIcon, HouseIcon, KeyIcon } from "../ui";

export const SERVICE_ICONS: Record<ServiceId, ComponentType> = {
  weg: BuildingIcon,
  miet: KeyIcon,
  gewerbe_se: HouseIcon,
};

type Props = {
  labelledBy: string;
  describedBy?: string;
  options: readonly Option[];
  icons?: Record<string, ComponentType>;
  value?: string;
  onChoose: (id: string) => void;
};

export function ChoiceGroup({ labelledBy, describedBy, options, icons, value, onChoose }: Props) {
  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className="grid gap-2.5">
      {options.map(({ id, label, hint }) => {
        const Icon = icons?.[id];
        const isSelected = value === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChoose(id)}
            className={`flex min-h-16 w-full items-center gap-4 rounded-2xl border-[1.5px] px-5 py-3 text-left font-semibold text-ink transition active:scale-[0.99] ${
              isSelected ? "border-brand-dark bg-brand-tint" : "border-line bg-white hover:border-brand-dark hover:bg-brand-tint"
            }`}
          >
            {Icon && <span className="text-brand-dark"><Icon /></span>}
            <span className="flex-1">
              {label}
              {hint && <span className="block text-sm font-normal text-mute">{hint}</span>}
            </span>
            {isSelected && <CheckIcon className="size-5 text-brand-dark" />}
          </button>
        );
      })}
    </div>
  );
}
