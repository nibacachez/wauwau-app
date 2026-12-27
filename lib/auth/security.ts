export const passwordRules = [
  { key: 'length', label: '8 caracteres como mínimo' },
  { key: 'lowercase', label: 'Una letra minúscula' },
  { key: 'uppercase', label: 'Una letra mayúscula' },
  { key: 'number', label: 'Un número' },
  { key: 'special', label: 'Un carácter especial' },
] as const;

export type PasswordRuleKey = (typeof passwordRules)[number]['key'];

export function getPasswordChecks(password: string): Record<PasswordRuleKey, boolean> {
  return {
    length: password.length >= 8,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

export function isStrongPassword(password: string) {
  return Object.values(getPasswordChecks(password)).every(Boolean);
}

export function normalizeChileanPhone(value: string) {
  const digits = value.replace(/\D/g, '');

  if (digits.startsWith('56')) {
    return `+${digits}`;
  }

  if (digits.startsWith('9')) {
    return `+56${digits}`;
  }

  return '';
}

export function isValidChileanMobile(value: string) {
  return /^\+569\d{8}$/.test(normalizeChileanPhone(value));
}
