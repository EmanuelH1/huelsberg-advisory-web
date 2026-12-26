import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "id"> & {
  name: string;
  label: string;
  error?: string;
  onValueChange: (value: string) => void;
};

export function TextField({ name, label, error, onValueChange, className = "", ...input }: Props) {
  const errorId = `${name}-error`;
  return (
    <div className={className}>
      <label htmlFor={name} className="font-semibold">{label}</label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onValueChange(event.target.value)}
        className={`mt-1.5 block min-h-13 w-full rounded-xl border-[1.5px] bg-white px-4 text-base transition placeholder:text-mute/70 focus:border-brand-dark focus:ring-3 focus:ring-brand/20 focus:outline-none ${
          error ? "border-danger" : "border-line"
        }`}
        {...input}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p id={id} className="mt-1.5 text-sm font-medium text-danger">{message}</p>;
}
