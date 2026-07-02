import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { LbcStore } from './lbc.store';
import { RadioCardComponent } from './components/radio-card.component';
import { AntennasCardComponent } from './components/antennas-card.component';
import { PathRainCardComponent } from './components/path-rain-card.component';
import { LinkBudgetDetailComponent } from './components/link-budget-detail.component';
import { ModulationTableComponent } from './components/modulation-table.component';

@Component({
  selector: 'app-lbc-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ButtonModule,
    RadioCardComponent,
    AntennasCardComponent,
    PathRainCardComponent,
    LinkBudgetDetailComponent,
    ModulationTableComponent,
  ],
  template: `
    <div class="lbc-root" [class.lbc-dark]="dark()">
      <header class="hdr">
        <div class="hdr-left">
          <div class="brand">📡 mmW Link Calculator</div>
          <div class="hdr-sub">ITU-R P.530-17 · P.838-3 · P.676-12 | Ceragon Planning tool ©</div>
        </div>
        <div class="hdr-right">
          <button class="theme-btn" (click)="toggleTheme()">
            <span>{{ dark() ? '☀' : '☾' }}</span>{{ dark() ? 'Light' : 'Dark' }}
          </button>
          <div class="band-info">
            <div class="band-badge" [class]="'band-' + bandLower()">{{ store.band() }}-Band &nbsp; {{ store.state().freq }} GHz</div>
            <div class="band-sub">{{ store.state().bw }} MHz · {{ store.state().pol }} Pol · {{ store.state().config }}</div>
          </div>
          <p-button label="Export to Excel" icon="pi pi-file-excel" severity="secondary" size="small" (onClick)="exportExcel()" />
        </div>
      </header>

      <div class="wrap">
        <aside class="inp-panel">
          <app-radio-card />
          <app-antennas-card />
          <app-path-rain-card />
        </aside>
        <main class="res-panel">
          <app-link-budget-detail />
          <app-modulation-table />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .hdr {
      position: sticky; top: 0; z-index: 20;
      display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
      padding: 12px 20px;
      background: linear-gradient(90deg, var(--hdr-from), var(--hdr-to));
      color: #e2e8f0;
    }
    .brand { font-size: 17px; font-weight: 600; }
    .hdr-sub { font-size: 10px; color: #93c5fd; margin-top: 3px; }
    .hdr-right { display: flex; align-items: center; gap: 14px; }
    .theme-btn {
      background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.2); color: #e2e8f0;
      padding: 5px 12px; border-radius: 20px; cursor: pointer; font-size: 12px; font-weight: 500;
      display: flex; align-items: center; gap: 6px;
    }
    .theme-btn:hover { background: rgba(255,255,255,.2); }
    .band-info { text-align: right; }
    .band-badge {
      font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 6px;
      background: #2563eb; color: #fff; display: inline-block;
    }
    .band-badge.band-e { background: #7c3aed; }
    .band-badge.band-w { background: #2563eb; }
    .band-badge.band-d { background: #0891b2; }
    .band-sub { color: #93c5fd; font-size: 10px; margin-top: 4px; }

    .wrap {
      max-width: 1340px; margin: 0 auto; padding: 16px;
      display: grid; grid-template-columns: 300px 1fr; gap: 16px; align-items: start;
    }
    .inp-panel { display: flex; flex-direction: column; gap: 16px; position: sticky; top: 76px; }
    .res-panel { display: flex; flex-direction: column; gap: 16px; min-width: 0; }

    @media (max-width: 1000px) {
      .wrap { grid-template-columns: 1fr; }
      .inp-panel { position: static; }
    }
  `],
})
export class LbcPageComponent {
  protected readonly store = inject(LbcStore);
  protected readonly dark = signal(false);

  protected readonly bandLower = computed(() => this.store.band().toLowerCase());

  toggleTheme(): void {
    this.dark.update(d => !d);
    document.documentElement.classList.toggle('app-dark', this.dark());
  }

  exportExcel(): void {
    // Wired in the export phase.
  }
}
