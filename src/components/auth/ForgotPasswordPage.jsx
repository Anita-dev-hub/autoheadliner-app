import { ArrowLeft, Mail } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/api/Client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthLink, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { safeReturnTo } from "@/lib/authReturnTo";

// /forgot-password: винаги завършва с общо съобщение, без да разкрива дали имейлът е регистриран.
export function ForgotPasswordPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await supabase.auth.resetPasswordRequest(email);
    } catch {
      // Резултатът е един и същ и в двата случая.
    } finally {
      setBusy(false);
      setSent(true);
    }
  }

  return (
    <AuthLayout icon={Mail} title="Нова парола" subtitle="Ще изпратим линк за възстановяване">
      {sent ? (
        <p className="text-center text-sm text-foreground">
          Ако съществува профил с този имейл, ще получите линк за смяна на паролата.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="forgot-email">Имейл адрес</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="forgot-email" type="email" autoComplete="email" autoFocus placeholder="ime@primer.bg" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required />
            </div>
          </div>
          <SubmitButton busy={busy} busyLabel="Изпращане…">
            Изпрати линк
          </SubmitButton>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <AuthLink to="/login" returnTo={returnTo}>
          <ArrowLeft className="mr-1 inline h-3 w-3" aria-hidden="true" />
          Обратно към входа
        </AuthLink>
      </p>
    </AuthLayout>
  );
}