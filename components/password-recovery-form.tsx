'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AuthError } from '@supabase/supabase-js';
import { PasswordStrength } from '@/components/password-strength';
import { isStrongPassword } from '@/lib/auth/security';
import { createClient } from '@/lib/supabase/client';
import { hasSupabaseConfig } from '@/lib/supabase/config';

type RecoveryStep = 'request' | 'verify' | 'reset';

const recoveryMessages: Record<string, string> = {
  email_address_invalid: 'El correo ingresado no es válido.',
  otp_expired: 'El código venció o ya fue utilizado. Solicita uno nuevo.',
  over_email_send_rate_limit:
    'Ya enviamos un correo recientemente. Espera un minuto antes de repetir.',
  weak_password: 'La contraseña nueva no cumple los requisitos de seguridad.',
};

function getRecoveryMessage(error: AuthError) {
  return (
    recoveryMessages[error.code ?? ''] ??
    'No pudimos completar la recuperación. Revisa los datos e inténtalo nuevamente.'
  );
}

export function PasswordRecoveryForm() {
  const router = useRouter();
  const configured = hasSupabaseConfig();
  const supabase = useMemo(
    () => (configured ? createClient() : null),
    [configured]
  );

  const [step, setStep] = useState<RecoveryStep>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const cleanEmail = email.trim().toLowerCase();

  const requestCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!supabase) {
      setError('Primero debes configurar la conexión con Supabase.');
      return;
    }

    if (!cleanEmail) {
      setError('Ingresa el correo asociado a tu cuenta.');
      return;
    }

    setLoading(true);
    const { error: requestError } =
      await supabase.auth.resetPasswordForEmail(cleanEmail);
    setLoading(false);

    if (requestError) {
      setError(getRecoveryMessage(requestError));
      return;
    }

    setStep('verify');
    setSuccess(
      'Te enviamos un código temporal. Revisa también la carpeta de correo no deseado.'
    );
  };

  const verifyCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!supabase) {
      setError('Primero debes configurar la conexión con Supabase.');
      return;
    }

    if (!/^\d{6,8}$/.test(code.trim())) {
      setError('Ingresa el código numérico recibido por correo.');
      return;
    }

    setLoading(true);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: code.trim(),
      type: 'recovery',
    });
    setLoading(false);

    if (verifyError) {
      setError(getRecoveryMessage(verifyError));
      return;
    }

    setStep('reset');
    setSuccess('Código confirmado. Ahora crea una contraseña nueva.');
  };

  const updatePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!supabase) {
      setError('Primero debes configurar la conexión con Supabase.');
      return;
    }

    if (!isStrongPassword(password)) {
      setError('La contraseña debe cumplir todos los requisitos indicados.');
      return;
    }

    if (password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });

    if (updateError) {
      setLoading(false);
      setError(getRecoveryMessage(updateError));
      return;
    }

    router.replace('/dashboard');
    router.refresh();
  };

  return (
    <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-[0_24px_70px_-35px_rgba(15,38,80,0.35)] sm:p-9">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#2d66bd]">
        Seguridad CanVia
      </p>
      <h1 className="mt-2 text-3xl font-black tracking-tight text-[#102548]">
        {step === 'request'
          ? 'Recupera tu contraseña'
          : step === 'verify'
            ? 'Confirma el código'
            : 'Crea una contraseña nueva'}
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">
        {step === 'request'
          ? 'Te enviaremos un código temporal al correo asociado a tu cuenta.'
          : step === 'verify'
            ? `Escribe el código que enviamos a ${cleanEmail}.`
            : 'La contraseña debe ser segura y repetirse correctamente.'}
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-800"
        >
          {success}
        </div>
      )}

      {step === 'request' && (
        <form onSubmit={requestCode} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">
              Correo electrónico
            </span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={loading}
              placeholder="nombre@correo.cl"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <SubmitButton loading={loading} configured={configured}>
            Enviar código
          </SubmitButton>
        </form>
      )}

      {step === 'verify' && (
        <form onSubmit={verifyCode} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">
              Código temporal
            </span>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, '').slice(0, 8))
              }
              disabled={loading}
              placeholder="123456"
              className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-center text-2xl font-black tracking-[0.35em] text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <SubmitButton loading={loading} configured={configured}>
            Confirmar código
          </SubmitButton>
          <button
            type="button"
            onClick={() => {
              setStep('request');
              setCode('');
              setError(null);
              setSuccess(null);
            }}
            className="w-full text-sm font-bold text-[#2d66bd] hover:text-[#174b91]"
          >
            Solicitar otro código
          </button>
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={updatePassword} className="mt-6 space-y-4">
          <PasswordInput
            label="Contraseña nueva"
            value={password}
            onChange={setPassword}
            visible={showPassword}
            disabled={loading}
          />
          <PasswordStrength password={password} />
          <PasswordInput
            label="Repite la contraseña"
            value={passwordConfirmation}
            onChange={setPasswordConfirmation}
            visible={showPassword}
            disabled={loading}
          />
          <label className="flex items-center gap-3 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
              className="h-4 w-4 accent-[#2d66bd]"
            />
            Mostrar las contraseñas
          </label>
          <SubmitButton loading={loading} configured={configured}>
            Guardar y entrar a mi cuenta
          </SubmitButton>
        </form>
      )}

      <Link
        href="/"
        className="mt-5 block text-center text-sm font-bold text-[#2d66bd] hover:text-[#174b91]"
      >
        Volver al inicio de sesión
      </Link>
    </div>
  );
}

function SubmitButton({
  children,
  configured,
  loading,
}: {
  children: React.ReactNode;
  configured: boolean;
  loading: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={loading || !configured}
      className="flex h-12 w-full items-center justify-center rounded-xl bg-[#174b91] px-4 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:bg-[#123f7c] focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-55"
    >
      {loading ? 'Procesando...' : children}
    </button>
  );
}

function PasswordInput({
  disabled,
  label,
  onChange,
  value,
  visible,
}: {
  disabled: boolean;
  label: string;
  onChange: (value: string) => void;
  value: string;
  visible: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </span>
      <input
        type={visible ? 'text' : 'password'}
        autoComplete="new-password"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder="Mínimo 8 caracteres"
        className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100"
      />
    </label>
  );
}
