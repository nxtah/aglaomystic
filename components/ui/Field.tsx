import { useId } from "react";

const control =
  "w-full rounded-2xl border border-line bg-white px-4 py-3 text-[0.95rem] text-charcoal transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-sage focus:outline-none focus:ring-4 focus:ring-sage/20 disabled:opacity-50 aria-[invalid=true]:border-error";

type FieldProps = { label: string; error?: string; hint?: string };

export function Input({ label, error, hint, ...rest }: FieldProps & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}{rest.required && <span aria-hidden> *</span>}</label>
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
      <label htmlFor={id} className="text-sm font-medium">{label}{rest.required && <span aria-hidden> *</span>}</label>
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
      <label htmlFor={id} className="text-sm font-medium">{label}{rest.required && <span aria-hidden> *</span>}</label>
      <select id={id} className={control} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} {...rest}>{children}</select>
      {hint && !error && <p id={`${id}-h`} className="text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-e`} role="alert" className="text-xs text-error">{error}</p>}
    </div>
  );
}
