import { computed, inject, Injectable, signal } from '@angular/core';
import { LinkBudgetService } from './services/link-budget.service';
import { Band, CalcResult, Config, LbcState, ModResult } from './lbc.types';
import { CAP_SIZES } from './lbc.data';

export const BAND_RANGES: Record<Band, { min: number; max: number; def: number; hint: string }> = {
  E: { min: 71, max: 86, def: 80, hint: 'E-Band: 71 – 86 GHz' },
  W: { min: 92, max: 115, def: 100, hint: 'W-Band: 92 – 115 GHz' },
  D: { min: 130, max: 175, def: 150, hint: 'D-Band: 130 – 175 GHz' },
};

const DEFAULT_STATE: LbcState = {
  freq: 80,
  bw: 2000,
  pol: 'V',
  antA: 0.6,
  antB: 0.6,
  bl: 1,
  config: '1+0',
  cFactor: 2,
  rainRate: 42,
  targetAvail: 99.995,
  distance: 1.8,
  selMod: '128 QAM',
  frameIdx: 0,
  acm: true,
  acmb: true,
  rslMode: 'typ_e6',
  ePowerHi: false,
  std: 'ETSI',
  wvd: 7.5,
  temp: 15,
  pres: 1013.3,
  useCustomAtmos: false,
};

/** Reactive store: holds calculator state and derives the computed link budget. */
@Injectable({ providedIn: 'root' })
export class LbcStore {
  private engine = inject(LinkBudgetService);

  readonly state = signal<LbcState>({ ...DEFAULT_STATE });

  /** Aggregate link-budget result, recomputed whenever state changes. */
  readonly calc = computed<CalcResult>(() => this.engine.computeWith(this.state()));

  readonly band = computed(() => this.calc().band);

  /** The currently selected modulation result (falls back to lowest valid). */
  readonly selectedMod = computed<ModResult | undefined>(() => {
    const mods = this.calc().mods;
    if (!mods.length) return undefined;
    return mods.find(m => m.mod === this.state().selMod) ?? mods[mods.length - 1];
  });

  readonly capacity = computed(() => {
    const s = this.state();
    return this.engine.getCap(s.bw, s.selMod, s.frameIdx, s.config);
  });

  readonly capacityLabel = computed(() => {
    const s = this.state();
    return `${CAP_SIZES[s.frameIdx]}${s.config === '2+0' ? ' · 2+0 ×2' : ''}`;
  });

  /** Patch one or more fields of the state. */
  patch(part: Partial<LbcState>): void {
    this.state.update(s => ({ ...s, ...part }));
    this.reconcileSelMod();
  }

  set<K extends keyof LbcState>(key: K, value: LbcState[K]): void {
    this.patch({ [key]: value } as Partial<LbcState>);
  }

  reset(): void {
    this.state.set({ ...DEFAULT_STATE });
  }

  /** Change band: snap frequency into range; clear E-power outside E-band. */
  setBand(band: Band): void {
    const r = BAND_RANGES[band];
    const cur = this.state().freq;
    const freq = cur >= r.min && cur <= r.max ? cur : r.def;
    this.patch({ freq, ...(band !== 'E' ? { ePowerHi: false } : {}) });
  }

  /** Config sets branching-loss base (1+0 → 1 dB, 2+0 → 4 dB) and auto polarization. */
  setConfig(config: Config): void {
    this.patch({ config, bl: config === '1+0' ? 1 : 4, pol: config === '1+0' ? 'V' : 'H' });
  }

  setAcm(on: boolean): void {
    this.patch(on ? { acm: true } : { acm: false, acmb: false });
  }

  setAcmb(on: boolean): void {
    if (!this.state().acm) return;
    const sel = this.state().selMod;
    const selMod = !on && (sel === 'BPSK1/2' || sel === 'BPSK1/4') ? 'BPSK' : sel;
    this.patch({ acmb: on, selMod });
  }

  setRslMode(typ: 'typ' | 'gty', ber: 'e6' | 'e3'): void {
    this.patch({ rslMode: `${typ}_${ber}` as LbcState['rslMode'] });
  }

  /** Branching-loss base for the current config. */
  blBase(): number {
    return this.state().config === '1+0' ? 1 : 4;
  }

  /** If the selected modulation is no longer valid, fall back to the lowest valid one. */
  private reconcileSelMod(): void {
    const valid = this.engine.validMods(this.state().acmb);
    if (!valid.includes(this.state().selMod)) {
      const fallback = valid[valid.length - 1] ?? 'BPSK';
      this.state.update(s => ({ ...s, selMod: fallback }));
    }
  }
}
