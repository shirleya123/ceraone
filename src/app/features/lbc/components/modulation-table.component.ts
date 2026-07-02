import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TableModule } from 'primeng/table';
import { LbcStore } from '../lbc.store';
import { LinkBudgetService } from '../services/link-budget.service';
import { fmtA, fmtSec, n } from '../lbc.format';
import { CAP_SIZES } from '../lbc.data';

interface ModRow {
  mod: string;
  tx: string;
  rsl: string;
  rxu: string;
  rxuPos: boolean;
  efm: string;
  efmCls: string;
  rainSec: string;
  mpSec: string;
  totSec: string;
  avail: string;
  availCls: string;
  pillCls: string;
  ok: boolean;
  cap: string;
}

@Component({
  selector: 'app-modulation-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TableModule],
  template: `
    <div class="lbc-card">
      <div class="sec-hdr wrap">
        <span class="sec-hdr-title">📋 Modulation Performance &amp; Capacity{{ modNote() }}</span>
        <div class="legend">
          <span><i class="dot ok"></i> Meets target</span>
          <span><i class="dot warn"></i> Within 0.5%</span>
          <span><i class="dot fail"></i> Below target</span>
        </div>
      </div>

      <p-table [value]="rows()" [scrollable]="true" scrollHeight="flex" styleClass="lbc-tbl" dataKey="mod">
        <ng-template pTemplate="header">
          <tr>
            <th class="left">Modulation</th>
            <th>TX (dBm)</th>
            <th>RSL Thr. (dBm)</th>
            <th>Unfaded RX (dBm)</th>
            <th>Fade Margin (dB)</th>
            <th>Rain Outage (s/yr)</th>
            <th>MP Outage (s/yr)</th>
            <th>Total Outage (s/yr)</th>
            <th>Availability (%)</th>
            <th>Status</th>
            <th class="cap-hdr">{{ capHeader() }}</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-r>
          <tr [class.sel]="r.mod === store.state().selMod" (click)="store.set('selMod', r.mod)">
            <td class="left mod">{{ r.mod }}</td>
            <td>{{ r.tx }}</td>
            <td>{{ r.rsl }}</td>
            <td [class.pos]="r.rxuPos" [class.neg]="!r.rxuPos">{{ r.rxu }}</td>
            <td [class]="r.efmCls">{{ r.efm }}</td>
            <td>{{ r.rainSec }}</td>
            <td>{{ r.mpSec }}</td>
            <td>{{ r.totSec }}</td>
            <td [class]="r.availCls">{{ r.avail }}</td>
            <td><span class="pill" [class]="r.pillCls">{{ r.ok ? '✓ OK' : '✗ FAIL' }}</span></td>
            <td class="cap-cell">{{ r.cap }}</td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `,
  styles: [`
    .sec-hdr.wrap { flex-wrap: wrap; }
    .legend { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .legend span { display: flex; align-items: center; gap: 4px; color: #93c5fd; font-size: 10px; }
    .dot { width: 8px; height: 8px; border-radius: 2px; display: inline-block; }
    .dot.ok { background: #059669; } .dot.warn { background: #d97706; } .dot.fail { background: #dc2626; }

    :host ::ng-deep .lbc-tbl table { font-size: 12.5px; }
    :host ::ng-deep .lbc-tbl th {
      background: var(--hdr-from); color: #e2e8f0; font-size: 11px; font-weight: 600;
      text-align: center; white-space: nowrap; padding: 8px 10px; border: none;
    }
    :host ::ng-deep .lbc-tbl th.left { text-align: left; }
    :host ::ng-deep .lbc-tbl th.cap-hdr { background: var(--teal-d); color: #cffafe; }
    :host ::ng-deep .lbc-tbl td {
      text-align: center; font-weight: 600; padding: 7px 10px;
      color: var(--text); border-color: var(--border-l); font-family: 'JetBrains Mono', monospace;
    }
    :host ::ng-deep .lbc-tbl td.left { text-align: left; font-family: 'Inter', sans-serif; }
    :host ::ng-deep .lbc-tbl tr { cursor: pointer; }
    :host ::ng-deep .lbc-tbl tbody tr:hover { background: var(--sl); }
    :host ::ng-deep .lbc-tbl tr.sel { background: var(--blue-l); }
    :host ::ng-deep .lbc-tbl tr.sel td:first-child { color: var(--blue); font-weight: 700; }
    .pos { color: var(--green); } .neg { color: var(--red); }
    .td-pos { color: var(--green); } .td-warn { color: var(--amber); } .td-neg { color: var(--red); }
    .avail-ok { color: var(--green); } .avail-warn { color: var(--amber); } .avail-fail { color: var(--red); }
    .cap-cell { background: var(--teal-l); color: var(--teal-d); }
    .pill { padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 700; }
    .pill-ok { background: var(--green-l); color: var(--green-d); }
    .pill-warn { background: var(--amber-l); color: var(--amber); }
    .pill-fail { background: var(--red-l); color: var(--red); }
  `],
})
export class ModulationTableComponent {
  protected readonly store = inject(LbcStore);
  private readonly engine = inject(LinkBudgetService);

  protected readonly modNote = computed(() => (+this.store.state().bw === 2000 ? ' (max 128 QAM at 2000 MHz)' : ''));

  protected readonly capHeader = computed(() => {
    const s = this.store.state();
    return `Capacity — ${CAP_SIZES[s.frameIdx]}${s.config === '2+0' ? ' (×2)' : ''}`;
  });

  protected readonly rows = computed<ModRow[]>(() => {
    const s = this.store.state();
    const ta = s.targetAvail;
    return this.store.calc().mods.map(r => {
      const cap = this.engine.getCap(s.bw, r.mod, s.frameIdx, s.config);
      return {
        mod: r.mod,
        tx: r.tx + ' dBm',
        rsl: n(r.rsl, 1) + ' dBm',
        rxu: n(r.rxu, 2) + ' dBm',
        rxuPos: r.rxu > r.rsl,
        efm: n(r.efm, 2) + ' dB',
        efmCls: r.efm > 10 ? 'td-pos' : r.efm > 0 ? 'td-warn' : 'td-neg',
        rainSec: fmtSec(r.rainSec),
        mpSec: fmtSec(r.mpSec),
        totSec: fmtSec(r.totSec),
        avail: fmtA(r.avail) + '%',
        availCls: r.avail >= ta ? 'avail-ok' : r.avail >= ta - 0.5 ? 'avail-warn' : 'avail-fail',
        pillCls: r.avail >= ta ? 'pill-ok' : r.avail >= ta - 0.5 ? 'pill-warn' : 'pill-fail',
        ok: r.ok,
        cap: this.engine.fmtCap(cap),
      };
    });
  });
}
