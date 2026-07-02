import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { LbcStore } from '../lbc.store';
import { n } from '../lbc.format';

@Component({
  selector: 'app-antennas-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, SelectModule, InputNumberModule],
  template: `
    <div class="lbc-card">
      <div class="card-hdr">🔭 Antennas</div>
      <div class="card-body">
        <div class="fld">
          <div class="lbl">Site A — {{ store.state().antA }} m → {{ gtLabel() }} dBi</div>
          <p-select [options]="diameters" optionLabel="label" optionValue="value"
            [ngModel]="store.state().antA" (ngModelChange)="store.set('antA', $event)" appendTo="body" />
        </div>
        <div class="fld">
          <div class="lbl">Site B — {{ store.state().antB }} m → {{ grLabel() }} dBi</div>
          <p-select [options]="diameters" optionLabel="label" optionValue="value"
            [ngModel]="store.state().antB" (ngModelChange)="store.set('antB', $event)" appendTo="body" />
        </div>
        <div class="fld">
          <div class="lbl">Additional Branching Loss (dB) <span class="sub">(config auto-set)</span></div>
          <p-inputnumber [ngModel]="store.state().bl" (ngModelChange)="store.set('bl', $event)"
            [min]="0" [max]="20" [step]="0.5" [minFractionDigits]="0" [maxFractionDigits]="1" [showButtons]="true" />
          <div class="hint">{{ blHint() }}</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sub { font-size: 9px; color: var(--text3); font-weight: 400; text-transform: none; }
  `],
})
export class AntennasCardComponent {
  protected readonly store = inject(LbcStore);

  protected readonly gtLabel = computed(() => n(this.store.calc().Gt, 1));
  protected readonly grLabel = computed(() => n(this.store.calc().Gr, 1));
  protected readonly blHint = computed(() => {
    const { bl, config } = this.store.state();
    const base = this.store.blBase();
    return `${config}: ${base} dB (config) + ${(bl - base).toFixed(1)} dB (extra) = ${bl.toFixed(1)} dB total`;
  });

  protected readonly diameters = [
    { label: '0.2 m', value: 0.2 },
    { label: '0.3 m', value: 0.3 },
    { label: '0.6 m', value: 0.6 },
    { label: '0.9 m', value: 0.9 },
  ];
}
