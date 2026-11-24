import { setCssVar } from 'quasar';
import { IThemeConfig } from 'src/components/models';

export const THEME_PRESETS: Record<string, Omit<IThemeConfig, 'preset'>> = {
  nord: {
    primary: '#81a1c1',
    secondary: '#4c566a',
    dark: '#2e3440',
    card: '#3b4252',
    text: '#eceff4',
  },
  amber: {
    primary: '#ebcb8b',
    secondary: '#5c4b37',
    dark: '#1f1a14',
    card: '#2d261e',
    text: '#f5efe6',
  },
  emerald: {
    primary: '#a3be8c',
    secondary: '#3b4d44',
    dark: '#182420',
    card: '#24342f',
    text: '#e8f3ee',
  },
  highContrast: {
    primary: '#4fc3f7',
    secondary: '#263238',
    dark: '#000000',
    card: '#121212',
    text: '#ffffff',
  },
};

export function defaultTheme(): IThemeConfig {
  return {
    preset: 'nord',
    ...THEME_PRESETS.nord,
  };
}

export function applyTheme(theme?: IThemeConfig): void {
  const t = { ...defaultTheme(), ...(theme || {}) };
  setCssVar('primary', t.primary);
  setCssVar('secondary', t.secondary);
  setCssVar('dark', t.dark);
  setCssVar('dark-page', t.dark);

  if (typeof document !== 'undefined') {
    const root = document.documentElement.style;
    root.setProperty('--sf-card-bg', t.card);
    root.setProperty('--sf-text-color', t.text);
    root.setProperty('--sf-dark-bg', t.dark);
  }
}

