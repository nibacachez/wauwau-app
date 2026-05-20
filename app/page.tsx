'use client';

import { useState } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

type FormMode = 'login' | 'signup';

export default function AuthPage() {
  const [mode, setMode] = useState<FormMode>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim()) {
      setError('Por favor, ingresa tu correo electrónico');
      return;
    }

    if (!password.trim()) {
      setError('Por favor, ingresa una contraseña');
      return;
    }

    if (mode === 'signup' && !termsAccepted) {
      setError('Debes aceptar los Términos y Condiciones para registrarte');
      return;
    }

    if (mode === 'signup' && password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              terms_accepted: true,
              signup_date: new Date().toISOString(),
            },
          },
        });

        if (error) {
          setError(error.message || 'Error al registrarse');
          return;
        }

        if (data) {
          setSuccess(
            'Registro exitoso. Por favor verifica tu correo electrónico para confirmar tu cuenta.'
          );
          setEmail('');
          setPassword('');
          setTermsAccepted(false);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setError(error.message || 'Error al iniciar sesión');
          return;
        }

        if (data) {
          setSuccess('Inicio de sesión exitoso. Redirigiendo...');
          setTimeout(() => {
            // window.location.href = '/dashboard';
          }, 1500);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Ocurrió un error inesperado'
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(mode === 'login' ? 'signup' : 'login');
    setError(null);
    setSuccess(null);
    setEmail('');
    setPassword('');
    setTermsAccepted(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-16 left-8 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
      <div className="absolute bottom-16 right-8 w-72 h-72 bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="backdrop-blur-xl bg-white/80 rounded-[2rem] border border-white/70 shadow-2xl p-10">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 rounded-[1.75rem] bg-blue-500/20 blur-3xl opacity-30"></div>
              <Image
                src="/logo-canvia.jpeg"
                alt="CanVia Logo"
                width={110}
                height={110}
                className="relative rounded-[1.75rem] shadow-2xl"
                priority
              />
            </div>
          </div>

          <div className="text-center mb-2">
            <h1 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-blue-600">
              CanVia
            </h1>
          </div>

          <div className="text-center mb-10">
            <p className="text-base text-slate-600 font-light">
              Excelencia en cada paso
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-3xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-3xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/90 px-4 py-3 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all duration-300">
              <div className="flex items-center gap-3">
                <span className={`text-slate-400 ${emailFocused ? 'text-blue-500' : ''}`}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"></path>
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"></path>
                  </svg>
                </span>
                <input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  disabled={loading}
                  className="w-full bg-transparent outline-none text-slate-900 placeholder-slate-400 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/90 px-4 py-3 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all duration-300">
              <div className="flex items-center gap-3">
                <span className={`text-slate-400 ${passwordFocused ? 'text-blue-500' : ''}`}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" />
                  </svg>
                </span>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  disabled={loading}
                  className="w-full bg-transparent outline-none text-slate-900 placeholder-slate-400 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {mode === 'signup' && (
              <p className="text-xs text-slate-500 ml-1">Mínimo 8 caracteres</p>
            )}

            {mode === 'signup' && (
              <div className="rounded-[1.5rem] border border-blue-200/70 bg-blue-50/70 p-4">
                <label className="flex items-start gap-3 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    disabled={loading}
                    className="mt-1.5 h-5 w-5 rounded-xl border-gray-300 text-blue-600 focus:ring-blue-500 accent-blue-600 disabled:cursor-not-allowed"
                  />
                  <span className="leading-relaxed">
                    Acepto los{' '}
                    <span className="font-semibold text-slate-900">Términos y Condiciones de CanVia SpA</span>
                    {' '}y declaro cumplir con la{' '}
                    <span className="font-semibold text-slate-900">Ley Cholito (Microchip y Vacunas al día)</span>.
                  </span>
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (mode === 'signup' && !termsAccepted)}
              className="w-full rounded-[1.5rem] bg-gradient-to-r from-blue-600 to-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
            >
              {loading ? 'Procesando...' : mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-600">
            {mode === 'login' ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
            <button
              type="button"
              onClick={toggleMode}
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              {mode === 'login' ? 'Regístrate aquí' : 'Inicia sesión aquí'}
            </button>
          </div>
        </div>

        <div className="mt-10 text-center px-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            CanVia es una plataforma tecnológica intermediaria. Contamos con <span className="font-semibold text-slate-900">política de Cero Tolerancia al Maltrato Animal</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
