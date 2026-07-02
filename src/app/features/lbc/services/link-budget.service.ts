import { Injectable } from '@angular/core';
import { AtmosResult, Band, CalcResult, LbcState, ModResult, Polarization, RainResult } from '../lbc.types';
import { CAPACITY, MODS, RC, RSL, RSL_OFFSETS, TX } from '../lbc.data';

const SECONDS_PER_YEAR = 31536e3;

/**
 * Pure ITU-R link-budget engine ported from `mmW_Link_Calculator_v3.html`.
 * Models: P.530-17 (fading), P.838-3 (rain), P.676-12 (atmosphere).
 */
@Injectable({ providedIn: 'root' })
export class LinkBudgetService {
  /** Band from frequency: E 71-86, W 92-115, D 130-175. */
  bandFor(f: number): Band {
    return f >= 130 ? 'D' : f >= 92 ? 'W' : 'E';
  }

  /** Capacity (Mbps) for a bandwidth/modulation/frame index, doubled for 2+0. */
  getCap(bw: number, mod: string, fi: number, config: string): number | null {
    const row = CAPACITY[+bw]?.[mod];
    if (!row) return null;
    const v = row[fi];
    if (v === undefined) return null;
    return config === '2+0' ? v * 2 : v;
  }

  fmtCap(v: number | null | undefined): string {
    if (v === null || v === undefined) return 'N/A';
    return v >= 1000 ? (v / 1000).toFixed(2) + ' Gbps' : v.toFixed(1) + ' Mbps';
  }

  /** Modulations valid for the given config. BPSK1/4 & BPSK1/2 only when ACMB on. */
  validMods(acmb: boolean): string[] {
    let mods = MODS;
    if (!acmb) mods = mods.filter(m => m !== 'BPSK1/4' && m !== 'BPSK1/2');
    return mods;
  }

  availToNines(a: number): number {
    if (a >= 100) return 7;
    const of = (100 - a) / 100;
    return of > 0 ? -Math.log10(of) : 7;
  }

  ninesToAvail(n: number): number {
    return 100 - Math.pow(10, -n) * 100;
  }

  private lerp(t: number, a: number, b: number): number {
    return a + t * (b - a);
  }

  /** Log-log interpolation of the rain coefficient table by frequency. */
  private llLerp(f: number): { f: number; kH: number; kV: number; aH: number; aV: number } {
    const tbl = RC;
    if (f <= tbl[0].f) return { ...tbl[0] };
    if (f >= tbl[tbl.length - 1].f) return { ...tbl[tbl.length - 1] };
    let i = 0;
    while (i < tbl.length - 1 && tbl[i + 1].f < f) i++;
    if (Math.abs(tbl[i].f - f) < 0.001) return { ...tbl[i] };
    const a = tbl[i], b = tbl[i + 1];
    const t = (Math.log10(f) - Math.log10(a.f)) / (Math.log10(b.f) - Math.log10(a.f));
    const ll = (v1: number, v2: number) => Math.pow(10, Math.log10(v1) + t * (Math.log10(v2) - Math.log10(v1)));
    return { f, kH: ll(a.kH, b.kH), kV: ll(a.kV, b.kV), aH: this.lerp(t, a.aH, b.aH), aV: this.lerp(t, a.aV, b.aV) };
  }

  /** Oxygen specific attenuation (dB/km), P.676-12 simplified for f < 350 GHz. */
  calcGammaO(f: number): number {
    return (7.19e-3 + 6.09 / (f * f + 0.227) + 4.81 / ((f - 57) * (f - 57) + 1.5)) * f * f * 1e-3;
  }

  /** Water-vapour specific attenuation (dB/km). rho = water vapour density (g/m³). */
  calcGammaW(f: number, rho = 7.5): number {
    const p = rho;
    return (0.05 + 0.0021 * p
      + 3.6 / ((f - 22.2) * (f - 22.2) + 8.5)
      + 10.6 / ((f - 183.3) * (f - 183.3) + 9)
      + 8.9 / ((f - 325.4) * (f - 325.4) + 26.3)
    ) * f * f * p * 1e-4;
  }

  getAtmos(f: number, rho = 7.5): AtmosResult {
    return { gW: this.calcGammaW(f, rho), gO: this.calcGammaO(f) };
  }

  /** Antenna gain (dBi) for diameter d (m) at frequency f (GHz), 55% efficiency. */
  antG(d: number, f: number): number {
    const lam = 0.3 / f;
    return 10 * Math.log10(0.55 * Math.pow((Math.PI * d) / lam, 2));
  }

  /** Free-space loss (dB). */
  fslFn(d: number, f: number): number {
    return 20 * Math.log10(d) + 20 * Math.log10(f) + 92.45;
  }

  /** ITU-R P.838-3 / P.530-17 rain attenuation at 0.01%. */
  calcRain(f: number, pol: Polarization, R: number, d: number): RainResult {
    const Rc = Math.min(R, 100);
    const c = this.llLerp(f);
    const k = pol === 'H' ? c.kH : c.kV;
    const a = pol === 'H' ? c.aH : c.aV;
    const gamma = k * Math.pow(Rc, a);
    const d0 = 35 * Math.exp(-0.015 * Rc);
    const dEff = d / (1 + d / d0);
    const A001 = gamma * dEff;
    return { gamma, dEff, A001, k, a, Rcapped: Rc };
  }

  /** Rain outage probability (%) — P.530-17 Section 2.3.1. */
  rainPct(A001: number, FM: number): number {
    if (FM <= 0) return 100;
    if (A001 <= 0 || FM >= A001) return 0.0001;
    const ratio = A001 / FM;
    if (ratio <= 1) return 0.0001;
    const c2 = -Math.log10(ratio) + 0.9208;
    const a2 = 0.043, b2 = 0.546;
    const disc = b2 * b2 - 4 * a2 * c2;
    if (disc < 0) return 0.0001;
    const y = (-b2 + Math.sqrt(disc)) / (2 * a2);
    const p = Math.pow(10, y);
    return Math.min(Math.max(p, 0.0001), 100);
  }

  /** Multipath flat-fading outage probability (%) — P.530-17 Section 2.3.2. */
  mpPct(FM: number, d: number, f: number, C: number): number {
    if (FM <= 0) return 100;
    const K = Math.pow(10, -C / 10);
    return Math.min(K * Math.pow(d, 3.5) * f * Math.pow(10, -FM / 10) * 1e-3, 100);
  }

  /** Full link-budget computation for a given state. */
  computeWith(s: LbcState): CalcResult {
    const { freq: f, bw, pol, antA, antB, bl, cFactor: C, rainRate: R, distance: d, targetAvail: ta } = s;
    const band = this.bandFor(f);
    const rslBand = band;
    const rho = s.useCustomAtmos ? s.wvd : 7.5;
    const FSL = this.fslFn(d, f);
    const atm = this.getAtmos(f, rho);
    const atmLoss = (atm.gW + atm.gO) * d;
    const Gt = this.antG(antA, f);
    const Gr = this.antG(antB, f);
    const rain = this.calcRain(f, pol, R, d);

    const vModList = this.validMods(s.acmb);
    const lastMod = vModList[0];
    const mods = vModList.map<ModResult | null>(mod => {
      const txBase = TX[rslBand]?.[mod] ?? TX['W']?.[mod] ?? TX['E']?.[mod];
      if (txBase == null) return null;
      const tx = txBase + (s.ePowerHi && rslBand === 'E' ? 3 : 0);
      const acmOffset = s.acm && mod !== lastMod ? 3.5 : 0;
      const baseRSL = RSL[rslBand]?.[mod]?.[String(bw)];
      if (baseRSL == null) return null;
      const rslOffset = RSL_OFFSETS[s.rslMode ?? 'typ_e6'] ?? 0;
      const rslV = baseRSL + rslOffset + acmOffset;
      const rxu = tx + Gt + Gr - FSL - atmLoss - bl;
      const efm = rxu - rslV;
      const pR = this.rainPct(rain.A001, efm);
      const pM = this.mpPct(efm, d, f, C);
      const pT = Math.min(pR + pM, 100);
      const avail = Math.max(0, 100 - pT);
      return {
        mod, tx, rsl: rslV, rxu, efm, pR, pM, pT, avail,
        rainSec: (pR / 100) * SECONDS_PER_YEAR,
        mpSec: (pM / 100) * SECONDS_PER_YEAR,
        totSec: (pT / 100) * SECONDS_PER_YEAR,
        ok: avail >= ta,
      };
    });
    return { band, FSL, atmLoss, atm, Gt, Gr, rain, mods: mods.filter((m): m is ModResult => m !== null) };
  }

  /** Binary-search the maximum distance (km) where a modulation meets target availability. */
  findMaxDistAt(state: LbcState, mod: string, ta: number): number {
    const chk = (d: number) => {
      const r = this.computeWith({ ...state, distance: d }).mods.find(m => m.mod === mod);
      return r ? r.avail : 0;
    };
    if (chk(0.05) < ta) return 0;
    let lo = 0.05, hi = 80;
    for (let i = 0; i < 44; i++) {
      const mid = (lo + hi) / 2;
      chk(mid) >= ta ? (lo = mid) : (hi = mid);
    }
    return (lo + hi) / 2;
  }
}
