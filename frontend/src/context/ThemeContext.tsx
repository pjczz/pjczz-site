import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type ThemeId = 'editorial' | 'midnight' | 'breeze' | 'brutal';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  subtitle: string;
  swatches: [string, string, string];
}

export const SITE_THEMES: ThemeMeta[] = [
  {
    id: 'editorial',
    name: '暖纸书房',
    subtitle: '温润米纸 · 衬线阅读感',
    swatches: ['#faf7f2', '#c2592a', '#1f1d1a'],
  },
  {
    id: 'midnight',
    name: '极夜赛博',
    subtitle: '深邃暗夜 · 玻璃微光感',
    swatches: ['#070b14', '#6366f1', '#38bdf8'],
  },
  {
    id: 'breeze',
    name: '清风薄荷',
    subtitle: '北欧极简 · 通透护眼绿',
    swatches: ['#f2f7f5', '#0d9488', '#132a26'],
  },
  {
    id: 'brutal',
    name: '新粗野主义',
    subtitle: '粗黑描边 · 高饱和撞色',
    swatches: ['#fffdf0', '#7c3aed', '#fef08a'],
  },
];

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (id: ThemeId) => void;
  currentMeta: ThemeMeta;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    const saved = localStorage.getItem('pjczz-site-theme') as ThemeId | null;
    if (saved && SITE_THEMES.some((t) => t.id === saved)) {
      return saved;
    }
    return 'editorial';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pjczz-site-theme', theme);
  }, [theme]);

  const currentMeta = SITE_THEMES.find((t) => t.id === theme) || SITE_THEMES[0];

  return (
    <ThemeContext.Provider value={{ theme, setTheme: setThemeState, currentMeta }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
