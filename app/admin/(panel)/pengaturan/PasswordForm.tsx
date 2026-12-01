"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/admin/FormStatus";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { changePassword, type PassState } from "./password";

export function PasswordForm() {
  const [state, action, pending] = useActionState<PassState, FormData>(changePassword, {});
  return (
    <form action={action} className="space-y-5">
      <Input label="Password sekarang" name="current" type="password" autoComplete="current-password" required />
      <Input label="Password baru" name="next" type="password" autoComplete="new-password" minLength={10} required hint="Minimal 10 karakter" />
      <Input label="Ulangi password baru" name="confirm" type="password" autoComplete="new-password" required />
      <div className="flex flex-wrap items-center gap-3"><Button type="submit" icon="lock" variant="secondary" loading={pending}>Ganti password</Button><FormStatus state={state} /></div>
    </form>
  );
}
