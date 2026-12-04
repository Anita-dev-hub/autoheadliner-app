import { Lock, Mail, Phone, User, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/api/Client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { MfaFlow } from "@/components/auth/MfaFlow";
import { MfaScreen } from "@/components/auth/MfaParts";
import { AuthError, AuthLink, GoogleButton, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { passwordSchema, profileSchema } from "@/lib/validation";
import { safeReturnTo } from "@/lib/authReturnTo";
import { supabase } from "../../api/Client";

const isAlreadyVerified = (err) => err?.status === 400 && /already verified/i.test(err?.message ?? "");

function collectErrors(result) {
  const errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}

/**
 * /register: регистрация → код по имейл → verifyOtp → setToken.
 * Регистрацията не влиза в профила автоматично (акаунтът е непотвърден),
 * затова стъпката с кода никога не се пропуска.
 */
export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState("form");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState(null);

  async function register(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    const profile = profileSchema.safeParse({ full_name: fullName, phone, avatar_url: "" });
    if (!profile.success) {
      setFieldErrors(collectErrors(profile));
      return;
    }
    const pass = passwordSchema.safeParse(password);
    if (!pass.success) {
      setFieldErrors({ password: pass.error.issues[0].message });
      return;
    }
    if (password !== confirm) {
      setFieldErrors({ confirm: "Паролите не съвпадат." });
      return;
    }

    setBusy(true);
    try {
      await supabase.auth.register({ email, password });
      setStep("otp");
    } catch (err) {
      setError(err.message || "Регистрацията не беше успешна.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await supabase.auth.verifyOtp({ email, otpCode });
      if (result?.mfa_required) {
        setMfaChallenge(result);
        return;
      }
      if (result?.access_token) supabase.auth.setToken(result.access_token);
      try {
        await supabase.auth.updateMe({ full_name: fullName, phone });
      } catch {
        // Името и телефонът могат да се добавят и по-късно от профила.
      }
      window.location.href = returnTo;
    } catch (err) {
      if (isAlreadyVerified(err)) setStep("already_verified");
      else setError(err.message || "Невалиден код за потвърждение.");
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    try {
      await supabase.auth.resendOtp(email);
      toast("Кодът е изпратен", { description: "Проверете имейла си за новия код." });
    } catch (err) {
      if (isAlreadyVerified(err)) setStep("already_verified");
      else setError(err.message || "Кодът не беше изпратен.");
    }
  }

  if (mfaChallenge) return <MfaScreen><MfaFlow challenge={mfaChallenge} returnTo={returnTo} /></MfaScreen>;

  if (step === "already_verified") {
    return (
      <AuthLayout icon={UserPlus} title="Създайте профил" subtitle="Регистрация в AutoRoof">
        <p className="mb-4 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{email}</span> вече е потвърден. Влезте, за да продължите.
        </p>
        <AuthLink to="/login" returnTo={returnTo} className="inline-flex h-12 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Вход
        </AuthLink>
      </AuthLayout>
    );
  }

  if (step === "otp") {
    return (
      <AuthLayout icon={UserPlus} title="Създайте профил" subtitle="Потвърдете имейла си">
        <form onSubmit={verify}>
          <p className="mb-4 text-sm text-muted-foreground">
            Изпратихме 6-цифрен код на <span className="font-medium text-foreground">{email}</span>.
          </p>
          <AuthError>{error}</AuthError>
          <div className="mb-6 flex justify-center">
            <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code">
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <SubmitButton busy={busy} busyLabel="Проверка…" disabled={busy || otpCode.length < 6}>
            Потвърди
          </SubmitButton>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Не получихте код?{" "}
            <button type="button" onClick={resend} className="font-medium text-primary hover:underline">
              Изпрати отново
            </button>
          </p>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={UserPlus} title="Създайте профил" subtitle="Регистрация в AutoRoof">
      <GoogleButton returnTo={returnTo} onError={setError} />
      <OrDivider />
      <AuthError>{error}</AuthError>
      <form onSubmit={register} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="register-name">Име и фамилия</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-name" autoComplete="name" autoFocus placeholder="Мария Иванова" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-12 pl-10" disabled={busy} />
          </div>
          {fieldErrors.full_name && <p className="text-xs text-destructive">{fieldErrors.full_name}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-phone">Телефон</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-phone" type="tel" autoComplete="tel" placeholder="+359 88 123 4567" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-12 pl-10" disabled={busy} />
          </div>
          {fieldErrors.phone && <p className="text-xs text-destructive">{fieldErrors.phone}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-email">Имейл</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-email" type="email" autoComplete="email" placeholder="ime@primer.bg" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" disabled={busy} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-password">Парола</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-password" type="password" autoComplete="new-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10" disabled={busy} required />
          </div>
          {fieldErrors.password ? (
            <p className="text-xs text-destructive">{fieldErrors.password}</p>
          ) : (
            <p className="text-xs text-muted-foreground">Минимум 8 символа и поне една цифра.</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-confirm">Повторете паролата</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-confirm" type="password" autoComplete="new-password" placeholder="••••••••" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 pl-10" disabled={busy} required />
          </div>
          {fieldErrors.confirm && <p className="text-xs text-destructive">{fieldErrors.confirm}</p>}
        </div>
        <SubmitButton busy={busy} busyLabel="Създаване…">
          Създай профил
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Вече имате профил?{" "}
        <AuthLink to="/login" returnTo={returnTo}>
          Вход
        </AuthLink>
      </p>
    </AuthLayout>
  );
}