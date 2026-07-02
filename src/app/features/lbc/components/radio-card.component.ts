import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { LbcStore, BAND_RANGES } from '../lbc.store';

@Component({
  selector: 'app-radio-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, SelectModule, InputNumberModule, SelectButtonModule, ToggleSwitchModule],
  template: `
    <div class="lbc-card">
      <div class="card-hdr">📡 Radio</div>
      <div class="card-body">
        <div class="fld">
          <div class="lbl">Band</div>
          <p-select [options]="bands" optionLabel="label" optionValue="value"
            [ngModel]="store.band()" (ngModelChange)="store.setBand($event)" appendTo="body" />
        </div>

        @if (store.band() === 'E') {
          <div class="fld">
            <div class="lbl">E-Band TX Power</div>
            <p-select [options]="ePower" optionLabel="label" optionValue="value"
              [ngModel]="store.state().ePowerHi" (ngModelChange)="store.set('ePowerHi', $event)" appendTo="body" />
          </div>
        }

        <div class="fld">
          <div class="lbl">Standard</div>
          <p-select [options]="standards" optionLabel="label" optionValue="value"
            [ngModel]="store.state().std" (ngModelChange)="store.set('std', $event)" appendTo="body" />
        </div>

        <div class="fld">
          <div class="lbl">Frequency (GHz)</div>
          <p-inputnumber [ngModel]="store.state().freq" (ngModelChange)="store.set('freq', $event)"
            [min]="range().min" [max]="range().max" [step]="1" [showButtons]="true" />
          <div class="hint">{{ range().hint }}</div>
        </div>

        <div class="fld">
          <div class="lbl">Bandwidth (MHz)</div>
          <p-select [options]="bandwidths" optionLabel="label" optionValue="value"
            [ngModel]="store.state().bw" (ngModelChange)="store.set('bw', $event)" appendTo="body" />
        </div>

        <div class="fld">
          <div class="lbl">Configuration</div>
          <p-select [options]="configs" optionLabel="label" optionValue="value"
            [ngModel]="store.state().config" (ngModelChange)="store.setConfig($event)" appendTo="body" />
        </div>

        <div class="fld">
          <div class="lbl">RSL Performance Level</div>
          <p-select [options]="rslTypical" optionLabel="label" optionValue="value"
            [ngModel]="rslTyp()" (ngModelChange)="store.setRslMode($event, rslBer())" appendTo="body" />
        </div>

        <div class="fld">
          <div class="lbl">RSL BER Threshold</div>
          <p-select [options]="rslBerOpts" optionLabel="label" optionValue="value"
            [ngModel]="rslBer()" (ngModelChange)="store.setRslMode(rslTyp(), $event)" appendTo="body" />
        </div>

        <div class="fld">
          <div class="lbl">ACM &amp; ACMB</div>
          <div class="toggles">
            <label class="tg">
              <p-toggleswitch [ngModel]="store.state().acm" (ngModelChange)="store.setAcm($event)" />
              <span>ACM</span>
            </label>
            <span class="divider"></span>
            <label class="tg" [class.dim]="!store.state().acm">
              <p-toggleswitch [ngModel]="store.state().acmb" [disabled]="!store.state().acm"
                (ngModelChange)="store.setAcmb($event)" />
              <span>ACMB</span>
            </label>
          </div>
        </div>

        <div class="fld">
          <div class="lbl">Polarization</div>
          <p-selectbutton [options]="pols" optionLabel="label" optionValue="value" [allowEmpty]="false"
            [ngModel]="store.state().pol" (ngModelChange)="store.set('pol', $event)" />
        </div>

        <div class="fld">
          <div class="lbl">Capacity Frame Size</div>
          <p-select [options]="frames" optionLabel="label" optionValue="value"
            [ngModel]="store.state().frameIdx" (ngModelChange)="store.set('frameIdx', $event)" appendTo="body" />
        </div>
      </div>
    </div>
  `,
  styles: [`
    .toggles { display: flex; align-items: center; gap: 16px; padding: 2px 0; }
    .tg { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; color: var(--text2); cursor: pointer; }
    .tg.dim { opacity: .5; }
    .divider { width: 1px; height: 20px; background: var(--border-l); }
  `],
})
export class RadioCardComponent {
  protected readonly store = inject(LbcStore);

  protected readonly range = computed(() => BAND_RANGES[this.store.band()]);
  protected readonly rslTyp = computed(() => this.store.state().rslMode.split('_')[0] as 'typ' | 'gty');
  protected readonly rslBer = computed(() => this.store.state().rslMode.split('_')[1] as 'e6' | 'e3');

  protected readonly bands = [
    { label: 'E-Band', value: 'E' },
    { label: 'W-Band', value: 'W' },
    { label: 'D-Band', value: 'D' },
  ];
  protected readonly ePower = [
    { label: 'Standard Power', value: false },
    { label: 'High Power', value: true },
  ];
  protected readonly standards = [
    { label: 'ETSI', value: 'ETSI' },
    { label: 'FCC', value: 'FCC' },
  ];
  protected readonly bandwidths = [
    { label: '250 MHz', value: 250 },
    { label: '500 MHz', value: 500 },
    { label: '1000 MHz', value: 1000 },
    { label: '2000 MHz', value: 2000 },
  ];
  protected readonly configs = [
    { label: '1+0', value: '1+0' },
    { label: '2+0', value: '2+0' },
  ];
  protected readonly rslTypical = [
    { label: 'Typical', value: 'typ' },
    { label: 'Guaranteed', value: 'gty' },
  ];
  protected readonly rslBerOpts = [
    { label: 'BER 10⁻⁶', value: 'e6' },
    { label: 'BER 10⁻³', value: 'e3' },
  ];
  protected readonly pols = [
    { label: 'H Pol', value: 'H' },
    { label: 'V Pol', value: 'V' },
  ];
  protected readonly frames = [
    { label: 'Radio (aggregate)', value: 0 },
    { label: '64 bytes', value: 1 },
    { label: '128 bytes', value: 2 },
    { label: '256 bytes', value: 3 },
    { label: '512 bytes', value: 4 },
    { label: '1024 bytes', value: 5 },
    { label: '1518 bytes (std)', value: 6 },
    { label: '576 bytes', value: 7 },
    { label: '9612 bytes (jumbo)', value: 8 },
  ];
}
