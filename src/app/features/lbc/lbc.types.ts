export type Polarization = 'H' | 'V';
export type Config = '1+0' | '2+0';
export type Band = 'E' | 'W' | 'D';
export type Standard = 'ETSI' | 'FCC';
export type RslMode = 'typ_e6' | 'gty_e6' | 'typ_e3' | 'gty_e3';

/** Full state of the link-budget calculator (ported from the legacy `state` object). */
export interface LbcState {
  freq: number;
  bw: number;
  pol: Polarization;
  antA: number;
  antB: number;
  bl: number;
  config: Config;
  cFactor: number;
  rainRate: number;
  targetAvail: number;
  distance: number;
  selMod: string;
  frameIdx: number;
  acm: boolean;
  acmb: boolean;
  rslMode: RslMode;
  ePowerHi: boolean;
  std: Standard;
  /** Water vapour density (g/m³) used by the P.676 approximation. */
  wvd: number;
  temp: number;
  pres: number;
  /** When true, the atmospheric loss uses the site-applied climate (wvd/temp/pres). */
  useCustomAtmos: boolean;
}

/** Per-modulation computed result. */
export interface ModResult {
  mod: string;
  tx: number;
  rsl: number;
  rxu: number;
  efm: number;
  pR: number;
  pM: number;
  pT: number;
  avail: number;
  rainSec: number;
  mpSec: number;
  totSec: number;
  ok: boolean;
}

export interface RainResult {
  gamma: number;
  dEff: number;
  A001: number;
  k: number;
  a: number;
  Rcapped: number;
}

export interface AtmosResult {
  gW: number;
  gO: number;
}

/** Aggregate link-budget computation result. */
export interface CalcResult {
  band: Band;
  FSL: number;
  atmLoss: number;
  atm: AtmosResult;
  Gt: number;
  Gr: number;
  rain: RainResult;
  mods: ModResult[];
}
