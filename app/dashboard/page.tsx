import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LogoutButton } from '@/components/logout-button';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

const ownerModules = [
  {
    title: 'Mi perfil',
    description: 'Completa tus datos y preferencias de contacto.',
    status: 'Cuenta creada',
    href: '/perfil',
  },
  {
    title: 'Mis mascotas',
    description: 'Registra sus cuidados, vacunas y necesidades especiales.',
    status: 'Próximo paso',
    href: '/mascotas',
  },
  {
    title: 'Mis paseos',
    description: 'Revisa solicitudes, fechas y estados de cada servicio.',
    status: 'En preparación',
  },
];

const walkerModules = [
  {
    title: 'Mi perfil profesional',
    description: 'Completa tu experiencia, cobertura y datos de contacto.',
    status: 'Cuenta creada',
    href: '/perfil',
  },
  {
    title: 'Solicitudes de paseo',
    description: 'Revisa solicitudes cercanas y elige cuáles aceptar.',
    status: 'Próximo paso',
  },
  {
    title: 'Mi agenda',
    description: 'Organiza horarios, paseos confirmados y disponibilidad.',
    status: 'En preparación',
  },
];

export default async function DashboardPage() {
  if (!hasSupabaseConfig()) {
    redirect('/');
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect('/');
  }

  const { data: perfil } = await supabase
    .from('perfiles')
    .select(
      'nombre_completo, tipo_usuario, telefono, biografia, avatar_url, verificado, calificacion_promedio'
    )
    .eq('id', data.claims.sub)
    .maybeSingle();

  const email =
    typeof data.claims.email === 'string'
      ? data.claims.email
      : 'usuario@canvia.cl';
  const metadata = data.claims.user_metadata;
  const fullName =
    metadata &&
    typeof metadata === 'object' &&
    'full_name' in metadata &&
    typeof metadata.full_name === 'string'
      ? metadata.full_name
      : '';
  const profileName =
    typeof perfil?.nombre_completo === 'string'
      ? perfil.nombre_completo
      : fullName;
  const firstName = profileName.split(' ')[0] || email.split('@')[0];
  const profileRole =
    perfil?.tipo_usuario === 'paseador' ? 'Paseador' : 'Dueño de mascota';
  const modules =
    perfil?.tipo_usuario === 'paseador' ? walkerModules : ownerModules;

  return (
    <main className="min-h-screen bg-[#f4f7fb] text-[#102548]">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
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
              <p className="text-lg font-black leading-5">CanVia</p>
              <p className="text-xs text-slate-500">Panel principal</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <section className="overflow-hidden rounded-[2rem] bg-[#0b2550] p-7 text-white shadow-xl shadow-blue-950/10 sm:p-10">
          <div className="relative z-10 max-w-2xl">
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                perfil
                  ? 'bg-emerald-400/15 text-emerald-200'
                  : 'bg-amber-300/15 text-amber-100'
              }`}
            >
              {perfil
                ? 'Perfil sincronizado con Supabase'
                : 'Sesión activa · perfil pendiente'}
            </span>
            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
              Hola, {firstName}
            </h1>
            <p className="mt-3 max-w-xl leading-7 text-blue-100/85">
              Tu cuenta ya puede iniciar y cerrar sesión correctamente. El
              perfil está configurado como <strong>{profileRole}</strong>.
              {perfil?.tipo_usuario === 'paseador'
                ? ' Desde aquí podrás completar tu presentación, revisar solicitudes y organizar tu agenda.'
                : ' Desde aquí podrás registrar tus mascotas y organizar sus próximos paseos.'}
            </p>
          </div>
        </section>

        <section className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.15em] text-[#2d66bd]">
                Tu espacio
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-tight">
                Estamos construyendo tu experiencia
              </h2>
            </div>
            <div className="text-right text-sm text-slate-500">
              <p>{email}</p>
              <p className="mt-1 font-semibold text-[#174b91]">{profileRole}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {modules.map((module, index) => (
              <article
                key={module.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-sm font-black text-[#174b91]">
                    {index + 1}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">
                    {module.status}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-black">
                  {'href' in module && module.href ? (
                    <Link
                      href={module.href}
                      className="transition hover:text-[#2d66bd]"
                    >
                      {module.title}
                    </Link>
                  ) : (
                    module.title
                  )}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {module.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <aside className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
          <strong>Siguiente etapa:</strong>{' '}
          {perfil?.tipo_usuario === 'paseador'
            ? 'completa tu perfil profesional. Luego conectaremos solicitudes, ubicación y agenda de paseos.'
            : 'completa tus datos personales. Luego podrás registrar tu primera mascota y solicitar paseos.'}
        </aside>
      </div>
    </main>
  );
}
