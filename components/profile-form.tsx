'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  isValidChileanMobile,
  normalizeChileanPhone,
} from '@/lib/auth/security';
import { createClient } from '@/lib/supabase/client';

type ProfileFormProps = {
  initialAvatarUrl: string;
  initialBiography: string;
  initialFullName: string;
  initialPhone: string;
  role: 'dueño' | 'paseador';
  userId: string;
};

export function ProfileForm({
  initialAvatarUrl,
  initialBiography,
  initialFullName,
  initialPhone,
  role,
  userId,
}: ProfileFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [biography, setBiography] = useState(initialBiography);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const cleanName = fullName.trim();
    const cleanBiography = biography.trim();
    const cleanPhone = normalizeChileanPhone(phone);

    if (cleanName.length < 2) {
      setError('Ingresa un nombre válido.');
      return;
    }

    if (!isValidChileanMobile(phone)) {
      setError(
        'Ingresa un teléfono móvil chileno válido, por ejemplo +56 9 1234 5678.'
      );
      return;
    }

    if (cleanBiography.length > 500) {
      setError('La presentación no puede superar los 500 caracteres.');
      return;
    }

    setLoading(true);
    const supabase = createClient();
    let nextAvatarUrl = avatarUrl || null;

    if (avatarFile) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(avatarFile.type)) {
        setLoading(false);
        setError('La foto debe ser JPG, PNG o WebP.');
        return;
      }

      if (avatarFile.size > 5 * 1024 * 1024) {
        setLoading(false);
        setError('La foto no puede superar los 5 MB.');
        return;
      }

      const extension = avatarFile.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = `${userId}/perfil-${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from('avatares')
        .upload(path, avatarFile, { upsert: true });

      if (uploadError) {
        setLoading(false);
        setError('No pudimos subir la foto. Revisa la configuración de Storage.');
        return;
      }

      nextAvatarUrl = supabase.storage.from('avatares').getPublicUrl(path)
        .data.publicUrl;
    }

    const { error: updateError } = await supabase
      .from('perfiles')
      .update({
        nombre_completo: cleanName,
        telefono: cleanPhone,
        biografia: cleanBiography || null,
        avatar_url: nextAvatarUrl,
      })
      .eq('id', userId);
    setLoading(false);

    if (updateError) {
      setError(
        'No pudimos guardar el perfil. Comprueba los datos e inténtalo nuevamente.'
      );
      return;
    }

    setPhone(cleanPhone);
    setAvatarUrl(nextAvatarUrl ?? '');
    setAvatarFile(null);
    setSuccess('Perfil actualizado correctamente.');
    router.refresh();
  };

  return (
    <form
      onSubmit={saveProfile}
      className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#2d66bd]">
            Datos de tu cuenta
          </p>
          <h1 className="mt-1 text-2xl font-black text-[#102548]">
            {role === 'paseador' ? 'Perfil profesional' : 'Mi perfil'}
          </h1>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#174b91]">
          {role === 'paseador' ? 'Paseador' : 'Dueño de mascota'}
        </span>
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-500">
        {role === 'paseador'
          ? 'Esta información ayudará a que los dueños conozcan tu experiencia y puedan contactarte.'
          : 'Mantén tus datos actualizados para coordinar correctamente el cuidado de tus mascotas.'}
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {success}
        </div>
      )}

      <div className="mt-6 grid gap-5">
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
          <div
            role="img"
            aria-label="Foto actual del perfil"
            className="h-24 w-24 shrink-0 rounded-2xl bg-slate-200 bg-cover bg-center shadow-inner"
            style={
              avatarUrl
                ? { backgroundImage: `url("${avatarUrl}")` }
                : undefined
            }
          >
            {!avatarUrl && (
              <span className="flex h-full items-center justify-center text-3xl font-black text-slate-400">
                {fullName.trim().charAt(0).toUpperCase() || '?'}
              </span>
            )}
          </div>
          <label className="block flex-1">
            <span className="mb-2 block text-sm font-bold text-slate-700">
              Foto de perfil
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) =>
                setAvatarFile(event.target.files?.[0] ?? null)
              }
              disabled={loading}
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#174b91] file:px-4 file:py-2 file:font-bold file:text-white"
            />
            <span className="mt-2 block text-xs text-slate-500">
              JPG, PNG o WebP. Máximo 5 MB.
            </span>
          </label>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">
            Nombre completo
          </span>
          <input
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            disabled={loading}
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none transition focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:opacity-60"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">
            Teléfono
          </span>
          <input
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            disabled={loading}
            placeholder="+56 9 1234 5678"
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none transition focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:opacity-60"
          />
        </label>

        <label className="block">
          <span className="mb-2 flex items-center justify-between gap-3 text-sm font-bold text-slate-700">
            <span>
              {role === 'paseador' ? 'Presentación profesional' : 'Sobre ti'}
            </span>
            <span className="font-medium text-slate-400">
              {biography.length}/500
            </span>
          </span>
          <textarea
            value={biography}
            onChange={(event) => setBiography(event.target.value)}
            disabled={loading}
            maxLength={500}
            rows={6}
            placeholder={
              role === 'paseador'
                ? 'Cuéntanos sobre tu experiencia, disponibilidad y forma de cuidar a las mascotas.'
                : 'Agrega información que pueda ser útil para coordinar los paseos.'
            }
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2d66bd] focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:opacity-60"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-[#174b91] px-4 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:bg-[#123f7c] focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-55"
      >
        {loading ? 'Guardando...' : 'Guardar cambios'}
      </button>
    </form>
  );
}
