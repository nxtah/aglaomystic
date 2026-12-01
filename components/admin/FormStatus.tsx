export function FormStatus({ state }: { state: { ok?: string; error?: string } }) {
  if (state.ok) return <p role="status" className="text-sm text-success">{state.ok}</p>;
  if (state.error) return <p role="alert" className="text-sm text-error">{state.error}</p>;
  return null;
}
