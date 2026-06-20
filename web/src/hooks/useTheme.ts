export type ThemePreference = 'dark' | 'light' | 'system';

const STORAGE_KEY = 'docubuddy-theme';

export function getStoredTheme(): ThemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light' || stored === 'system') return stored;
  } catch { /* ignore */ }
  return 'dark';
}

export function saveTheme(preference: ThemePreference) {
  localStorage.setItem(STORAGE_KEY, preference);
}

export function resolveTheme(preference: ThemePreference): 'dark' | 'light' {
  if (preference === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return preference;
}

export function applyTheme(preference: ThemePreference) {
  const resolved = resolveTheme(preference);
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.style.colorScheme = resolved;
}

export function initTheme() {
  applyTheme(getStoredTheme());
}

export function useThemeListener(onSystemChange: () => void) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const handler = () => onSystemChange();
  media.addEventListener('change', handler);
  return () => media.removeEventListener('change', handler);
}
