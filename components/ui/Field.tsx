import { useId } from "react";

const control =
  "w-full min-h-12 rounded-2xl border border-transparent bg-ivory px-4 py-3 text-base text-charcoal ring-1 ring-deep-forest/10 transition-[background-color,box-shadow] placeholder:text-muted/60 hover:ring-deep-forest/25 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage disabled:opacity-50 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-error/70";

type FieldProps = { label: string; error?: string; hint?: string };

export function Input({ label, error, hint, ...rest }: FieldProps & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-deep-forest">{label}{rest.required && <span aria-hidden> *</span>}</label>
      <input id={id} className={control} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} {...rest} />
      {hint && !error && <p id={`${id}-h`} className="text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-e`} role="alert" className="text-xs text-error">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, hint, ...rest }: FieldProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-deep-forest">{label}{rest.required && <span aria-hidden> *</span>}</label>
      <textarea id={id} rows={4} className={control} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} {...rest} />
      {hint && !error && <p id={`${id}-h`} className="text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-e`} role="alert" className="text-xs text-error">{error}</p>}
    </div>
  );
}

export function Select({ label, error, hint, children, ...rest }: FieldProps & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-deep-forest">{label}{rest.required && <span aria-hidden> *</span>}</label>
      <select id={id} className={control} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} {...rest}>{children}</select>
      {hint && !error && <p id={`${id}-h`} className="text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-e`} role="alert" className="text-xs text-error">{error}</p>}
    </div>
  );
}
