import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { LbcStore } from '../lbc.store';
import { LinkBudgetService } from '../services/link-budget.service';
import { fmtA, fmtSec, n } from '../lbc.format';
import { MODS } from '../lbc.data';

@Component({
  selector: 'app-link-budget-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, SelectModule],
  template: `
    <div class="lbc-card">
      <div class="sec-hdr">
        <span class="sec-hdr-title">📊 Link Budget Detail</span>
        <div class="mod-pick">
          <span>Modulation:</span>
          <p-select [options]="modOptions()" optionLabel="label" optionValue="value"
            [ngModel]="store.state().selMod" (ngModelChange)="store.set('selMod', $event)" appendTo="body" />
        </div>
      </div>

      @if (vm(); as v) {
        <div class="budget-grid">
          <!-- Path Components -->
          <div class="bg-col">
            <div class="bg-col-title bc-path">Path Components</div>
            <div class="brow"><span>Free Space Loss</span><span class="v">{{ v.fsl }}</span></div>
            <div class="brow"><span>Temperature</span><span class="v dim">{{ v.temp }}</span></div>
            <div class="brow"><span>Pressure</span><span class="v dim">{{ v.pres }}</span></div>
            <div class="brow"><span>Water Vapour Density</span><span class="v dim">{{ v.wvd }}</span></div>
            <div class="brow"><span>Atmospheric Loss</span><span class="v">{{ v.atm }}</span></div>
            <div class="brow sub"><span>└ γ<sub>H₂O</sub></span><span class="v dim">{{ v.gw }}</span></div>
            <div class="brow sub"><span>└ γ<sub>O₂</sub></span><span class="v dim">{{ v.go }}</span></div>
            <div class="brow"><span>Branching Loss</span><span class="v dim">{{ v.bl }}</span></div>
            <div class="brow"><span>Gain Tx (Site A)</span><span class="v hl">{{ v.gt }}</span></div>
            <div class="brow"><span>Gain Rx (Site B)</span><span class="v hl">{{ v.gr }}</span></div>
          </div>

          <!-- Link Power + Rain -->
          <div class="bg-col">
            <div class="bg-col-title bc-link">Link Power</div>
            <div class="brow"><span>TX Power</span><span class="v">{{ v.tx }}</span></div>
            <div class="brow"><span>RSL Threshold</span><span class="v">{{ v.rsl }}</span></div>
            <div class="brow"><span>Unfaded RX Power</span><span class="v hl">{{ v.rxu }}</span></div>
            <div class="brow"><span>Effective FM</span><span class="v" [class]="v.efmCls">{{ v.efm }}</span></div>
            <div class="bg-col-title bc-path mt">Rain — ITU-R P.838-3 / P.837-8</div>
            <div class="brow"><span>R₀.₀₁ Rain Rate</span><span class="v">{{ v.r001 }}</span></div>
            <div class="brow"><span>Rain Source</span><span class="v dim">{{ v.rsrc }}</span></div>
            <div class="brow"><span>Specific γ (k, α)</span><span class="v">{{ v.gam }}</span></div>
            <div class="brow"><span>Eff. path length</span><span class="v">{{ v.deff }}</span></div>
            <div class="brow"><span>A₀.₀₁ (rain atten.)</span><span class="v" [class.warn]="v.a001Warn">{{ v.a001 }}</span></div>
            <div class="brow sub"><span>└ d₀ (eff. factor)</span><span class="v dim">{{ v.d0 }}</span></div>
          </div>

          <!-- Availability & Capacity -->
          <div class="bg-col">
            <div class="bg-col-title bc-avail">Availability &amp; Capacity</div>
            <div class="brow"><span>Target</span><span class="v">{{ v.tgt }}</span></div>
            <div class="brow"><span>Target outage</span><span class="v">{{ v.tsec }}</span></div>
            <div class="brow"><span>Rain outage</span><span class="v" [class.warn]="v.rainWarn">{{ v.rsec }}</span></div>
            <div class="brow"><span>Multipath outage</span><span class="v dim">{{ v.msec }}</span></div>
            <div class="brow"><span>Total outage</span><span class="v" [class]="v.ok ? 'hl' : 'warn'">{{ v.tsec2 }}</span></div>

            <div class="status-box" [class.ok]="v.ok" [class.fail]="!v.ok">
              <div class="status-num">{{ v.avail }}</div>
              <div class="status-lbl">{{ v.ok ? '✓ Meets target' : '✗ Below target' }}</div>
            </div>

            <div class="cap-badge">
              <div class="cap-num">{{ v.cap }}</div>
              <div class="cap-lbl">Capacity ({{ store.capacityLabel() }})</div>
            </div>

            <div class="bar-wrap">
              <div class="bar-lbl">Rain FM used: {{ v.usedPct }}%</div>
              <div class="bar-track"><div class="bar-fill" [style.width.%]="v.used" [style.background]="v.barColor"></div></div>
            </div>
          </div>
        </div>
      } @else {
        <div class="empty">No modulations available for this configuration. Try a different bandwidth.</div>
      }
    </div>
  `,
  styles: [`
    .mod-pick { display: flex; align-items: center; gap: 8px; color: #93c5fd; font-size: 11px; }
    .budget-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0;
    }
    .bg-col { padding: 12px 16px; border-right: 1px solid var(--border-l); }
    .bg-col:last-child { border-right: none; }
    .bg-col-title {
      font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em;
      padding: 4px 0 8px; color: var(--text3);
    }
    .bc-path { color: var(--teal-d); }
    .bc-link { color: var(--blue); }
    .bc-avail { color: var(--green-d); }
    .mt { margin-top: 10px; border-top: 1px solid var(--border-l); }
    .brow {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      font-size: 12px; color: var(--text2); padding: 3px 0;
    }
    .brow.sub span:first-child { padding-left: 10px; color: var(--text3); }
    .brow .v { font-family: 'JetBrains Mono', monospace; font-weight: 600; color: var(--text); font-size: 12px; }
    .v.dim { color: var(--text3); font-weight: 500; }
    .v.hl { color: var(--blue); }
    .v.warn { color: var(--amber); }
    .v.err { color: var(--red); }

    .status-box { border-radius: 10px; padding: 12px; text-align: center; margin-top: 12px; }
    .status-box.ok { background: var(--green-l); }
    .status-box.fail { background: var(--red-l); }
    .status-num { font-size: 26px; font-weight: 700; font-family: 'JetBrains Mono', monospace; }
    .status-box.ok .status-num { color: var(--green-d); }
    .status-box.fail .status-num { color: var(--red); }
    .status-lbl { font-size: 11px; font-weight: 600; margin-top: 2px; }
    .status-box.ok .status-lbl { color: var(--green-d); }
    .status-box.fail .status-lbl { color: var(--red); }

    .cap-badge { background: var(--teal-l); border-radius: 10px; padding: 10px; text-align: center; margin-top: 8px; }
    .cap-num { font-size: 20px; font-weight: 700; color: var(--teal-d); font-family: 'JetBrains Mono', monospace; }
    .cap-lbl { font-size: 10px; color: var(--teal-d); margin-top: 2px; }

    .bar-wrap { margin-top: 8px; }
    .bar-lbl { font-size: 10.5px; color: var(--text3); margin-bottom: 4px; }
    .bar-track { height: 7px; background: var(--border-l); border-radius: 4px; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 4px; transition: width .3s ease; }

    .empty { padding: 24px; text-align: center; color: var(--red); font-size: 13px; }

    @media (max-width: 760px) { .budget-grid { grid-template-columns: 1fr; } .bg-col { border-right: none; border-bottom: 1px solid var(--border-l); } }
  `],
})
export class LinkBudgetDetailComponent {
  protected readonly store = inject(LbcStore);
  private readonly engine = inject(LinkBudgetService);

  protected readonly modOptions = computed(() => {
    const valid = this.engine.validMods(this.store.state().acmb);
    return MODS.filter(m => valid.includes(m)).map(m => ({ label: m, value: m }));
  });

  protected readonly vm = computed(() => {
    const s = this.store.state();
    const c = this.store.calc();
    const sel = this.store.selectedMod();
    if (!sel) return null;

    const tSec = s.targetAvail >= 100 ? 0 : ((100 - s.targetAvail) / 100) * 31536e3;
    const d0 = 35 * Math.exp(-0.015 * s.rainRate);
    const used = Math.min((c.rain.A001 / Math.max(sel.efm, 0.01)) * 100, 100);

    return {
      fsl: n(c.FSL) + ' dB',
      temp: s.temp.toFixed(1) + ' °C',
      pres: s.pres.toFixed(1) + ' hPa',
      wvd: s.wvd.toFixed(2) + ' g/m³',
      atm: n(c.atmLoss) + ' dB',
      gw: n(c.atm.gW, 6) + ' dB/km (P.676-12)',
      go: n(c.atm.gO, 6) + ' dB/km (P.676-12)',
      bl: n(s.bl, 1) + ' dB  (' + s.config + ')',
      gt: n(c.Gt, 1) + ' dBi',
      gr: n(c.Gr, 1) + ' dBi',

      tx: (sel.tx != null ? sel.tx : '—') + ' dBm',
      rsl: n(sel.rsl, 1) + ' dBm',
      rxu: n(sel.rxu, 2) + ' dBm',
      efm: n(sel.efm, 2) + ' dB',
      efmCls: sel.efm > 0 ? 'hl' : sel.efm > -5 ? 'warn' : 'err',
      r001: s.rainRate.toFixed(0) + ' mm/h',
      rsrc: s.useCustomAtmos ? 'Site climate' : 'Manual',
      gam: n(c.rain.gamma, 4) + ' dB/km',
      deff: n(c.rain.dEff, 4) + ' km',
      a001: n(c.rain.A001, 3) + ' dB',
      a001Warn: c.rain.A001 > sel.efm,
      d0: d0.toFixed(2) + ' km (r=' + n(c.rain.dEff / s.distance, 3) + ')',

      tgt: fmtA(s.targetAvail) + '%',
      tsec: fmtSec(tSec),
      rsec: fmtSec(sel.rainSec),
      rainWarn: sel.pR > 100 - s.targetAvail,
      msec: fmtSec(sel.mpSec),
      tsec2: fmtSec(sel.totSec),
      ok: sel.ok,
      avail: fmtA(sel.avail) + '%',
      cap: this.engine.fmtCap(this.store.capacity()),
      used,
      usedPct: used.toFixed(0),
      barColor: used > 100 ? '#dc2626' : used > 80 ? '#d97706' : '#059669',
    };
  });
}
