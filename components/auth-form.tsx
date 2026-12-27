'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AuthError } from '@supabase/supabase-js';
import { PasswordStrength } from '@/components/password-strength';
import {
  isStrongPassword,
  isValidChileanMobile,
  normalizeChileanPhone,
} from '@/lib/auth/security';
import { createClient } from '@/lib/supabase/client';
import { hasSupabaseConfig } from '@/lib/supabase/config';

type FormMode = 'login' | 'signup';
type UserType = 'dueño' | 'paseador';

const authMessages: Record<string, string> = {
  email_address_invalid: 'El correo ingresado no es válido.',
  email_exists: 'Ya existe una cuenta asociada a este correo.',
  email_not_confirmed: 'Debes confirmar tu correo antes de iniciar sesión.',
  invalid_credentials: 'El correo o la contraseña no son correctos.',
  over_email_send_rate_limit:
    'Se enviaron demasiados correos. Espera unos minutos e inténtalo nuevamente.',
  user_already_exists: 'Ya existe una cuenta asociada a este correo.',
  weak_password: 'La contraseña no cumple con los requisitos de seguridad.',
};

function getAuthMessage(error: AuthError) {
  return (
    authMessages[error.code ?? ''] ??
    'No pudimos completar la solicitud. Revisa tus datos e inténtalo nuevamente.'
  );
}

export function AuthForm() {
  const router = useRouter();
  const configured = hasSupabaseConfig();
  const supabase = useMemo(
    () => (configured ? createClient() : null),
    [configured]
  );

  const [mode, setMode] = useState<FormMode>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [userType, setUserType] = useState<UserType>('dueño');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let active = true;

    supabase.auth.getClaims().then(({ data }) => {
      if (active && data?.claims) {
        router.replace('/dashboard');
      }
    });

    return () => {
      active = false;
    };
  }, [router, supabase]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!supabase) {
      setError('Primero debes configurar la conexión con Supabase.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    const cleanPhone = normalizeChileanPhone(phone);

    if (mode === 'signup' && cleanName.length < 2) {
      setError('Ingresa tu nombre para crear la cuenta.');
      return;
    }

    if (!cleanEmail) {
      setError('Ingresa tu correo electrónico.');
      return;
    }

    if (mode === 'signup' && !isValidChileanMobile(phone)) {
      setError(
        'Ingresa un teléfono móvil chileno válido, por ejemplo +56 9 1234 5678.'
      );
      return;
    }

    if (mode === 'signup' && !isStrongPassword(password)) {
      setError(
        'La contraseña debe cumplir todos los requisitos de seguridad indicados.'
      );
      return;
    }

    if (mode === 'login' && password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (mode === 'signup' && !termsAccepted) {
      setError('Debes aceptar los términos para registrarte.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: cleanName,
              telefono: cleanPhone,
              tipo_usuario: userType,
              terms_accepted: true,
              terms_accepted_at: new Date().toISOString(),
            },
          },
        });

        if (signUpError) {
          setError(getAuthMessage(signUpError));
          return;
        }

        if (data.session) {
          router.replace('/dashboard');
          router.refresh();
          return;
        }

        setSuccess(
          'Cuenta creada. Revisa tu correo y confirma el enlace para poder ingresar.'
        );
        setFullName('');
        setEmail('');
        setPhone('');
        setPassword('');
        setTermsAccepted(false);
        return;
      }

      const { error: signInError } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

      if (signInError) {
        setError(getAuthMessage(signInError));
        return;
      }

      router.replace('/dashboard');
      router.refresh();
    } catch {
      setError(
        'No fue posible comunicarse con el servicio. Comprueba tu conexión e inténtalo nuevamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  const changeMode = (nextMode: FormMode) => {
    setMode(nextMode);
    setError(null);
    setSuccess(null);
    setPassword('');
    setTermsAccepted(false);
  };

  return (
    <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-[0_24px_70px_-35px_rgba(15,38,80,0.35)] sm:p-9">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#2d66bd]">
          Bienvenido a CanVia
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#102548]">
          {mode === 'signup' ? 'Crea tu cuenta' : 'Vuelve a tu cuenta'}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {mode === 'signup'
            ? 'Comienza a organizar el cuidado y los paseos de tu mascota.'
            : 'Ingresa para revisar tus mascotas y próximos paseos.'}
        </p>
      </div>

      <div className="mt-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => changeMode('signup')}
          aria-pressed={mode === 'signup'}
          className={`rounded-lg px-3 py-2.5 text-sm font-bold transition ${
            mode === 'signup'
              ? 'bg-white text-[#123363] shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Registrarme
        </button>
        <button
          type="button"
          onClick={() => changeMode('login')}
          aria-pressed={mode === 'login'}
          className={`rounded-lg px-3 py-2.5 text-sm font-bold transition ${
            mode === 'login'
              ? 'bg-white text-[#123363] shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Iniciar sesión
        </button>
      </div>

      {!configured && (
        <div
          role="status"
          className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900"
        >
          <strong>Falta conectar Supabase.</strong> Copia{' '}
          <code>.env.example</code> como <code>.env.local</code> y completa la
          URL y la clave pública del proyecto.
        </div>
      )}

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

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === 'signup' && (
          <>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">
                Nombre
              </span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                disabled={loading}
                placeholder="Tu nombre"
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </label>

            <fieldset>
              <legend className="mb-2 text-sm font-bold text-slate-700">
                Quiero registrarme como
              </legend>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    ['dueño', 'Dueño de mascota'],
                    ['paseador', 'Paseador'],
                  ] as const
                ).map(([value, label]) => (
                  <label
                    key={value}
                    className={`cursor-pointer rounded-xl border p-3 text-center text-sm font-bold transition ${
                      userType === value
                        ? 'border-[#2d66bd] bg-blue-50 text-[#174b91] ring-2 ring-blue-100'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="userType"
                      value={value}
                      checked={userType === value}
                      onChange={() => setUserType(value)}
                      disabled={loading}
                      className="sr-only"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        )}

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">
            Correo electrónico
          </span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={loading}
            placeholder="nombre@correo.cl"
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </label>

        {mode === 'signup' && (
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">
              Teléfono
            </span>
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              inputMode="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              disabled={loading}
              placeholder="+56 9 1234 5678"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <span className="mt-2 block text-xs leading-5 text-slate-500">
              Se utilizará para coordinar paseos y comunicaciones importantes.
            </span>
          </label>
        )}

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">
            Contraseña
          </span>
          <span className="relative block">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete={
                mode === 'signup' ? 'new-password' : 'current-password'
              }
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading}
              placeholder="Mínimo 8 caracteres"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 transition hover:text-[#2d66bd]"
              aria-label={
                showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
              }
            >
              {showPassword ? (
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 fill-none stroke-current stroke-2"
                  aria-hidden="true"
                >
                  <path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.2A10.8 10.8 0 0 1 12 4c5 0 8.5 4.3 9 5-.4.6-1.5 2-3.2 3.2M6.6 6.6C4.5 7.8 3.3 9.3 3 10c.5.8 4 5 9 5 1 0 2-.2 2.9-.5" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 fill-none stroke-current stroke-2"
                  aria-hidden="true"
                >
                  <path d="M3 12s3.5-5 9-5 9 5 9 5-3.5 5-9 5-9-5-9-5Z" />
                  <circle cx="12" cy="12" r="2.5" />
                </svg>
              )}
            </button>
          </span>
        </label>

        {mode === 'signup' && <PasswordStrength password={password} />}

        {mode === 'login' && (
          <div className="text-right">
            <Link
              href="/recuperar-contrasena"
              className="text-sm font-bold text-[#2d66bd] hover:text-[#174b91]"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        )}

        {mode === 'signup' && (
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(event) => setTermsAccepted(event.target.checked)}
              disabled={loading}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#2d66bd]"
            />
            <span className="text-xs leading-5 text-slate-600">
              Acepto los términos y condiciones de CanVia y declaro mantener
              al día los cuidados exigidos para mi mascota.
            </span>
          </label>
        )}

        <button
          type="submit"
          disabled={loading || !configured}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-[#174b91] px-4 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:bg-[#123f7c] focus:outline-none focus:ring-4 focus:ring-blue-200 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
        >
          {loading
            ? 'Procesando...'
            : mode === 'login'
              ? 'Ingresar a CanVia'
              : 'Crear mi cuenta'}
        </button>
      </form>
    </div>
  );
}
