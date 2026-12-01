import { Link } from "@tanstack/react-router";
import { AlertTriangle, Lock } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/api/Client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// /reset-password: имейлът за възстановяване води тук с ?token=.
export function ResetPasswordPage() {
  const token = new URLSearchParams(window.location.search).get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (password.length < 8 || !/\d/.test(password)) {
      setError("Паролата трябва да е поне 8 символа и да съдържа поне една цифра.");
      return;
    }
    if (password !== confirm) {
      setError("Паролите не съвпадат.");
      return;
    }
    setBusy(true);
    try {
      await supabase.auth.resetPassword({ resetToken: token, newPassword: password });
      window.location.href = "/login";
    } catch (err) {
      setError(err.message || "Паролата не беше сменена.");
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <AuthLayout
        icon={AlertTriangle}
        title="Невалиден линк"
        subtitle="Линкът за смяна на парола липсва или е изтекъл"
        footer={
          <Link to="/forgot-password" className="font-medium text-primary hover:underline">
            Заяви нов линк
          </Link>
        }
      >
        <p className="text-center text-sm text-foreground">
          Линкът, който използвате, е непълен. Заявете нов имейл за смяна на паролата.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={Lock} title="Нова парола" subtitle="Въведете новата си парола">
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="reset-password">Нова парола</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="reset-password" type="password" autoComplete="new-password" autoFocus placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10" required />
          </div>
          <p className="text-xs text-muted-foreground">Минимум 8 символа и поне една цифра.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="reset-confirm">Повторете паролата</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="reset-confirm" type="password" autoComplete="new-password" placeholder="••••••••" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="Запазване…">
          Запази паролата
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}