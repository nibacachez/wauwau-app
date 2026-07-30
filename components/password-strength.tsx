import {
  getPasswordChecks,
  passwordRules,
} from '@/lib/auth/security';

type PasswordStrengthProps = {
  password: string;
};

export function PasswordStrength({ password }: PasswordStrengthProps) {
  if (!password) {
    return null;
  }

  const checks = getPasswordChecks(password);
  const score = Object.values(checks).filter(Boolean).length;
  const strength =
    score <= 2
      ? { label: 'Débil', bar: 'bg-red-500', text: 'text-red-700' }
      : score <= 4
        ? { label: 'Intermedia', bar: 'bg-amber-400', text: 'text-amber-700' }
        : { label: 'Segura', bar: 'bg-emerald-500', text: 'text-emerald-700' };

  return (
    <div
      className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
      aria-live="polite"
    >
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-slate-600">Seguridad de la contraseña</span>
        <span className={strength.text}>{strength.label}</span>
      </div>

      <div className="mt-3 grid grid-cols-5 gap-1.5" aria-hidden="true">
        {passwordRules.map((rule, index) => (
          <span
            key={rule.key}
            className={`h-1.5 rounded-full ${
              index < score ? strength.bar : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {passwordRules.map((rule) => {
          const completed = checks[rule.key];

          return (
            <li
              key={rule.key}
              className={`flex items-center gap-2 text-xs ${
                completed ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-black ${
                  completed
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-200 text-slate-500'
                }`}
                aria-hidden="true"
              >
                {completed ? '✓' : '•'}
              </span>
              {rule.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
