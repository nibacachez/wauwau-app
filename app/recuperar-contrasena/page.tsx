import Image from 'next/image';
import { PasswordRecoveryForm } from '@/components/password-recovery-form';

export const metadata = {
  title: 'Recuperar contraseña',
};

export default function PasswordRecoveryPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7fb] px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="mb-7 flex items-center justify-center gap-3">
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

        <PasswordRecoveryForm />
      </div>
    </main>
  );
}
