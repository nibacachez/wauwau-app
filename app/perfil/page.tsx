import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ProfileForm } from '@/components/profile-form';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Mi perfil',
};

export default async function ProfilePage() {
  if (!hasSupabaseConfig()) {
    redirect('/');
  }

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();

  if (authError || !authData?.claims?.sub) {
    redirect('/');
  }

  const { data: profile } = await supabase
    .from('perfiles')
    .select('nombre_completo, tipo_usuario, telefono, biografia, avatar_url')
    .eq('id', authData.claims.sub)
    .maybeSingle();

  if (!profile) {
    redirect('/dashboard');
  }

  const role = profile.tipo_usuario === 'paseador' ? 'paseador' : 'dueño';

  return (
    <main className="min-h-screen bg-[#f4f7fb] px-4 py-6 text-[#102548] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex items-center justify-between gap-4">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="h-11 w-11 overflow-hidden rounded-xl bg-white shadow-sm">
              <Image
                src="/logo-canvia.jpeg"
                alt="Logo de CanVia"
                width={44}
                height={44}
                className="h-full w-full object-contain"
                priority
              />
            </div>
            <div>
              <p className="font-black">CanVia</p>
              <p className="text-xs text-slate-500">Volver al panel</p>
            </div>
          </Link>
        </header>

        <ProfileForm
          userId={authData.claims.sub}
          role={role}
          initialAvatarUrl={profile.avatar_url ?? ''}
          initialFullName={profile.nombre_completo ?? ''}
          initialPhone={profile.telefono ?? ''}
          initialBiography={profile.biografia ?? ''}
        />
      </div>
    </main>
  );
}
