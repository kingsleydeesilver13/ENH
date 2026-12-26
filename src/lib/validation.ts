// Validation helpers synchronized with firebase-blueprint.json maxLength and pattern constraints.

export function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 200 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed);
}

export function isValidPhone(phone: string): boolean {
  const cleaned = phone.trim();
  return cleaned.length >= 7 && cleaned.length <= 25 && /^[+\d\s\-()]+$/.test(cleaned);
}

export function sanitizeId(input: string): string {
  const cleaned = input.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `doc-${Date.now()}`;
}

export function isValidUrlOrEmpty(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  return (
    trimmed.length <= 1000 &&
    (trimmed.startsWith('https://') || trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/'))
  );
}
