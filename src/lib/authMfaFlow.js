
import { supabase } from "@/api/Client";

export async function listMfaFactors() {
  const { data, error } = await supabase.auth.mfa.listFactors();

  if (error) throw error;

  return {
    totp: data?.totp ?? [],
    phone: data?.phone ?? [],
    all: [
      ...(data?.totp ?? []),
      ...(data?.phone ?? []),
    ],
  };
}

export async function getMfaAssuranceLevel() {
  const { data, error } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

  if (error) throw error;

  return data;
}

export async function requiresMfaVerification() {
  const assurance = await getMfaAssuranceLevel();

  return (
    assurance.currentLevel === "aal1" &&
    assurance.nextLevel === "aal2"
  );
}

export async function enrollTotp(friendlyName = "AutoRoof") {
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName,
  });

  if (error) throw error;

  return {
    id: data.id,
    type: data.type,
    friendlyName: data.friendly_name,
    qrCode: data.totp?.qr_code,
    secret: data.totp?.secret,
    uri: data.totp?.uri,
  };
}

export async function enrollPhone(phoneNumber) {
  if (!phoneNumber?.trim()) {
    throw new Error("Въведи телефонен номер.");
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "phone",
    phone: phoneNumber.trim(),
  });

  if (error) throw error;

  return {
    id: data.id,
    type: data.type,
    phone: data.phone,
  };
}

export async function createMfaChallenge(factorId) {
  if (!factorId) {
    throw new Error("Липсва идентификатор на MFA фактор.");
  }

  const { data, error } = await supabase.auth.mfa.challenge({
    factorId,
  });

  if (error) throw error;

  return {
    id: data.id,
    expiresAt: data.expires_at,
  };
}

export async function verifyMfaCode({
  factorId,
  challengeId,
  code,
}) {
  if (!factorId || !challengeId || !code?.trim()) {
    throw new Error("Необходими са фактор, challenge и код.");
  }

  const { data, error } = await supabase.auth.mfa.verify({
    factorId,
    challengeId,
    code: code.trim(),
  });

  if (error) throw error;

  return data;
}

export async function challengeAndVerifyMfa({
  factorId,
  code,
}) {
  if (!factorId || !code?.trim()) {
    throw new Error("Необходими са фактор и код.");
  }

  const { data, error } =
    await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code: code.trim(),
    });

  if (error) throw error;

  return data;
}

export async function removeMfaFactor(factorId) {
  if (!factorId) {
    throw new Error("Липсва идентификатор на MFA фактор.");
  }

  const { data, error } = await supabase.auth.mfa.unenroll({
    factorId,
  });

  if (error) throw error;

  return data;
}

export async function signInWithProvider() {
  throw new Error(
    "Google входът ще бъде активиран след настройката на Expo OAuth callback."
  );
}
