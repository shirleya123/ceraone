import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectButtonModule } from 'primeng/selectbutton';
import { LbcStore } from '../lbc.store';
import { RAIN_ZONES } from '../lbc.data';
import { fmtSec } from '../lbc.format';

@Component({
  selector: 'app-path-rain-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, SelectModule, InputNumberModule, SelectButtonModule],
  template: `
    <div class="lbc-card">
      <div class="card-hdr">🌧️ Path &amp; Rain</div>
      <div class="card-body">
        <div class="fld">
          <div class="lbl">Distance ({{ store.state().std === 'FCC' ? 'mi' : 'km' }})</div>
          <p-inputnumber [ngModel]="store.state().distance" (ngModelChange)="store.set('distance', $event)"
            [min]="0.1" [max]="50" [step]="0.1" [minFractionDigits]="1" [maxFractionDigits]="2" [showButtons]="true" />
        </div>

        <div class="fld">
          <div class="lbl">Rain Zone</div>
          <p-select [options]="rainOptions" optionLabel="label" optionValue="value"
            [ngModel]="rainSel()" (ngModelChange)="onRainZone($event)" appendTo="body" />
          @if (manual()) {
            <p-inputnumber class="mt" [ngModel]="store.state().rainRate" (ngModelChange)="store.set('rainRate', $event)"
              [min]="1" [max]="300" [step]="1" placeholder="Custom R0.01 (mm/h)" [showButtons]="true" />
          }
        </div>

        <div class="fld">
          <div class="lbl">C Factor (terrain)</div>
          <p-selectbutton [options]="cFactors" optionLabel="label" optionValue="value" [allowEmpty]="false"
            [ngModel]="store.state().cFactor" (ngModelChange)="store.set('cFactor', $event)" />
        </div>

        <div class="fld">
          <div class="lbl">Target Availability (%)</div>
          <p-select [options]="targets" optionLabel="label" optionValue="value"
            [ngModel]="store.state().targetAvail" (ngModelChange)="store.set('targetAvail', $event)" appendTo="body" />
          <div class="hint">≡ {{ targetOutage() }} outage/year</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mt { margin-top: 5px; display: block; }
  `],
})
export class PathRainCardComponent {
  protected readonly store = inject(LbcStore);

  protected readonly manual = signal(true);

  protected readonly rainSel = computed(() => (this.manual() ? -1 : this.store.state().rainRate));

  protected readonly targetOutage = computed(() => {
    const ta = this.store.state().targetAvail;
    const sec = ta >= 100 ? 0 : ((100 - ta) / 100) * 31536e3;
    return fmtSec(sec);
  });

  protected readonly rainOptions = [{ label: 'Manual', value: -1 }, ...RAIN_ZONES];

  protected readonly cFactors = [
    { label: 'Smooth', value: 0 },
    { label: 'Average', value: 2 },
    { label: 'Rough', value: 4 },
  ];

  protected readonly targets = [
    { label: '99.000 %', value: 99 },
    { label: '99.500 %', value: 99.5 },
    { label: '99.900 %', value: 99.9 },
    { label: '99.950 %', value: 99.95 },
    { label: '99.990 %', value: 99.99 },
    { label: '99.995 %', value: 99.995 },
    { label: '99.998 %', value: 99.998 },
    { label: '99.999 %', value: 99.999 },
    { label: '100.000 %', value: 100 },
  ];

  protected onRainZone(value: number): void {
    if (value === -1) {
      this.manual.set(true);
      return;
    }
    this.manual.set(false);
    this.store.set('rainRate', value);
  }
}
