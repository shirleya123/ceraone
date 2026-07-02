import { Injectable, signal, effect } from '@angular/core';

export type Theme = 'light' | 'dark';
export type ThemePreference = 'light' | 'dark' | 'system';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  /** What the user chose: light, dark, or follow the browser */
  preference = signal<ThemePreference>(this.getStoredPreference());

  /** The resolved theme actually applied */
  theme = signal<Theme>(this.resolve(this.getStoredPreference()));

  constructor() {
    // Listen for OS-level theme changes
    this.mediaQuery.addEventListener('change', () => {
      if (this.preference() === 'system') {
        this.theme.set(this.systemTheme());
      }
    });

    // Apply theme to DOM whenever it changes
    effect(() => {
      document.documentElement.setAttribute('data-theme', this.theme());
    });
  }

  /** Cycle through: system → light → dark → system */
  toggle(): void {
    const order: ThemePreference[] = ['system', 'light', 'dark'];
    const current = order.indexOf(this.preference());
    const next = order[(current + 1) % order.length];
    this.setPreference(next);
  }

  setPreference(pref: ThemePreference): void {
    this.preference.set(pref);
    this.theme.set(this.resolve(pref));
    localStorage.setItem('ceraone-theme-pref', pref);
  }

  private resolve(pref: ThemePreference): Theme {
    if (pref === 'system') return this.systemTheme();
    return pref;
  }

  private systemTheme(): Theme {
    return this.mediaQuery.matches ? 'dark' : 'light';
  }

  private getStoredPreference(): ThemePreference {
    const stored = localStorage.getItem('ceraone-theme-pref') as ThemePreference;
    return stored || 'system';
  }
}
