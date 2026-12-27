import Image from 'next/image';
import { AuthForm } from '@/components/auth-form';

const benefits = [
  {
    title: 'Cuidado responsable',
    description: 'El bienestar de tu mascota está primero en cada servicio.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-7-4.6-7-11a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 6.4-7 11-7 11Z" />
      </svg>
    ),
  },
  {
    title: 'Paseadores confiables',
    description: 'Perfiles claros para elegir con mayor tranquilidad.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m9 12 2 2 4-5m5 3a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" />
      </svg>
    ),
  },
  {
    title: 'Todo en un solo lugar',
    description: 'Organiza mascotas, solicitudes y próximos paseos.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
      </svg>
    ),
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f4f7fb] lg:grid lg:grid-cols-[1.08fr_0.92fr]">
      <section className="relative hidden overflow-hidden bg-[#0b2550] px-12 py-10 text-white lg:flex lg:min-h-screen lg:flex-col xl:px-20">
        <div className="absolute -left-28 top-1/3 h-80 w-80 rounded-full bg-[#2d66bd]/35 blur-3xl" />
        <div className="absolute -right-24 -top-20 h-96 w-96 rounded-full bg-[#efaa55]/20 blur-3xl" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-lg shadow-blue-950/30">
            <Image
              src="/logo-canvia.jpeg"
              alt="Logo de CanVia"
              width={64}
              height={64}
              className="h-full w-full object-contain"
              priority
            />
          </div>
          <div>
            <p className="text-2xl font-black tracking-tight">CanVia</p>
            <p className="text-sm text-blue-100">Excelencia en cada paso</p>
          </div>
        </div>

        <div className="relative z-10 my-auto max-w-2xl py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-blue-50 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-[#f2b35f]" />
            Paseos confiables para mascotas felices
          </span>

          <h1 className="mt-7 max-w-xl text-5xl font-black leading-[1.05] tracking-[-0.04em] xl:text-6xl">
            Tu mascota bien cuidada, estés donde estés.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-blue-100/90">
            Conecta con personas que comparten el mismo compromiso por el
            bienestar animal y organiza cada paseo con tranquilidad.
          </p>

          <div className="mt-10 grid gap-4 xl:grid-cols-3">
            {benefits.map((benefit) => (
              <article
                key={benefit.title}
                className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2b35f] text-[#0b2550] [&_svg]:h-5 [&_svg]:w-5 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-2">
                  {benefit.icon}
                </div>
                <h2 className="font-bold">{benefit.title}</h2>
                <p className="mt-1 text-sm leading-5 text-blue-100/75">
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs leading-5 text-blue-100/70">
          Política de cero tolerancia al maltrato animal.
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-8 lg:px-12">
        <div className="w-full max-w-lg">
          <div className="mb-7 flex items-center justify-center gap-3 lg:hidden">
            <div className="h-14 w-14 overflow-hidden rounded-2xl bg-white shadow-md">
              <Image
                src="/logo-canvia.jpeg"
                alt="Logo de CanVia"
                width={56}
                height={56}
                className="h-full w-full object-contain"
                priority
              />
            </div>
            <div>
              <p className="text-xl font-black text-[#0b2550]">CanVia</p>
              <p className="text-xs font-medium text-slate-500">
                Excelencia en cada paso
              </p>
            </div>
          </div>

          <AuthForm />

          <p className="mx-auto mt-6 max-w-md text-center text-xs leading-5 text-slate-500">
            CanVia es una plataforma tecnológica intermediaria. El bienestar
            animal es parte central de nuestra comunidad.
          </p>
        </div>
      </section>
    </main>
  );
}
