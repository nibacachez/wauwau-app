import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { PetManager, type Pet } from '@/components/pet-manager';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Mis mascotas',
};

export default async function PetsPage() {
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
    .select('tipo_usuario')
    .eq('id', authData.claims.sub)
    .maybeSingle();

  if (profile?.tipo_usuario !== 'dueño') {
    redirect('/dashboard');
  }

  const { data: pets } = await supabase
    .from('mascotas')
    .select(
      'id, nombre, raza, foto_url, carnet_vacunas_url, instrucciones_especiales, nivel_energia, numero_microchip, sociabilidad_perros, sociabilidad_personas, verificacion_carnet'
    )
    .eq('id_dueno', authData.claims.sub)
    .order('created_at', { ascending: false });

  return (
    <main className="min-h-screen bg-[#f4f7fb] px-4 py-6 text-[#102548] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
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

        <PetManager
          userId={authData.claims.sub}
          initialPets={(pets as Pet[] | null) ?? []}
        />
      </div>
    </main>
  );
}
