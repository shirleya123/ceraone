import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type UnitType = 'radio' | 'dish' | 'node';
export type UnitState = 'idle' | 'connecting' | 'live';

/**
 * A single Ceragon hardware unit on the network canvas.
 *
 * Drop a real product image via [src] (place files in `public/units/`, e.g.
 * src="/units/ip20.png"). When no image is provided, a clean stylized SVG
 * stand-in is rendered so the experience works before art is added.
 */
@Component({
  selector: 'app-ceragon-unit',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="unit" [class.is-connecting]="state() === 'connecting'" [class.is-live]="state() === 'live'">
      <div class="unit-visual" [style.--accent]="accent()">
        <!-- Emanating signal arcs -->
        @if (state() !== 'idle') {
          <span class="signal s1"></span>
          <span class="signal s2"></span>
          <span class="signal s3"></span>
        }

        <div class="unit-art">
          @if (src(); as image) {
            <img class="unit-photo" [src]="image" [alt]="label()" />
          } @else {
            @switch (type()) {
              @case ('dish') {
                <svg viewBox="0 0 100 100" class="unit-svg">
                  <ellipse cx="50" cy="46" rx="30" ry="30" fill="var(--unit-body)" stroke="var(--unit-edge)" stroke-width="1.5"/>
                  <ellipse cx="50" cy="46" rx="22" ry="22" fill="none" stroke="var(--unit-edge)" stroke-width="1" opacity="0.5"/>
                  <ellipse cx="50" cy="46" rx="13" ry="13" fill="none" stroke="var(--unit-edge)" stroke-width="1" opacity="0.4"/>
                  <line x1="50" y1="46" x2="72" y2="22" stroke="var(--unit-edge)" stroke-width="2"/>
                  <circle cx="72" cy="22" r="5" fill="var(--accent)"/>
                  <rect x="46" y="74" width="8" height="18" rx="2" fill="var(--unit-mount)"/>
                  <rect x="38" y="90" width="24" height="5" rx="2" fill="var(--unit-mount)"/>
                </svg>
              }
              @case ('node') {
                <svg viewBox="0 0 100 100" class="unit-svg">
                  <rect x="22" y="28" width="56" height="14" rx="3" fill="var(--unit-body)" stroke="var(--unit-edge)" stroke-width="1.2"/>
                  <rect x="22" y="46" width="56" height="14" rx="3" fill="var(--unit-body)" stroke="var(--unit-edge)" stroke-width="1.2"/>
                  <rect x="22" y="64" width="56" height="14" rx="3" fill="var(--unit-body)" stroke="var(--unit-edge)" stroke-width="1.2"/>
                  @for (p of ports; track p) {
                    <rect [attr.x]="28 + p * 7" y="32" width="4" height="6" rx="1" fill="var(--accent)"/>
                    <rect [attr.x]="28 + p * 7" y="50" width="4" height="6" rx="1" fill="var(--unit-edge)"/>
                    <rect [attr.x]="28 + p * 7" y="68" width="4" height="6" rx="1" fill="var(--unit-edge)"/>
                  }
                </svg>
              }
              @default {
                <svg viewBox="0 0 100 100" class="unit-svg">
                  <rect x="28" y="20" width="44" height="56" rx="8" fill="var(--unit-body)" stroke="var(--unit-edge)" stroke-width="1.5"/>
                  <rect x="34" y="27" width="32" height="3" rx="1.5" fill="var(--unit-edge)" opacity="0.5"/>
                  <rect x="34" y="33" width="32" height="3" rx="1.5" fill="var(--unit-edge)" opacity="0.5"/>
                  <rect x="34" y="39" width="32" height="3" rx="1.5" fill="var(--unit-edge)" opacity="0.5"/>
                  <circle cx="40" cy="64" r="3.2" class="led"/>
                  <rect x="50" y="61" width="16" height="6" rx="3" fill="var(--unit-edge)" opacity="0.4"/>
                  <line x1="50" y1="20" x2="50" y2="8" stroke="var(--unit-edge)" stroke-width="2"/>
                  <circle cx="50" cy="8" r="3.5" fill="var(--accent)"/>
                  <rect x="44" y="76" width="12" height="14" rx="2" fill="var(--unit-mount)"/>
                </svg>
              }
            }
          }
        </div>

        <span class="status-led"></span>
      </div>

      @if (label()) {
        <div class="unit-labels">
          <span class="unit-label">{{ label() }}</span>
          @if (sublabel()) { <span class="unit-sub">{{ sublabel() }}</span> }
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: inline-block; }

    .unit {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      --unit-body: var(--bg-secondary);
      --unit-edge: var(--text-tertiary);
      --unit-mount: var(--text-tertiary);
    }

    .unit-visual {
      position: relative;
      width: 76px;
      height: 76px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .unit-art {
      position: relative;
      z-index: 2;
      width: 64px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 16px;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      box-shadow: var(--card-shadow);
      transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease, border-color 0.4s ease;
    }

    .is-live .unit-art {
      border-color: color-mix(in srgb, var(--accent) 55%, transparent);
      box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent),
                  0 8px 28px color-mix(in srgb, var(--accent) 22%, transparent);
    }

    .unit-svg { width: 100%; height: 100%; display: block; }
    .unit-photo { width: 100%; height: 100%; object-fit: contain; display: block; }

    .led { fill: var(--text-tertiary); }
    .is-connecting .led { fill: #d4a054; }
    .is-live .led { fill: #3a9e7e; }

    /* Status LED dot on the unit corner */
    .status-led {
      position: absolute;
      z-index: 3;
      right: 6px;
      bottom: 6px;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--text-tertiary);
      box-shadow: 0 0 0 2px var(--bg-secondary);
      transition: background 0.4s ease;
    }
    .is-connecting .status-led {
      background: #d4a054;
      animation: led-pulse 1.1s ease-in-out infinite;
    }
    .is-live .status-led {
      background: #3a9e7e;
      box-shadow: 0 0 0 2px var(--bg-secondary), 0 0 10px rgba(58, 158, 126, 0.8);
    }

    @keyframes led-pulse {
      0%, 100% { opacity: 0.4; transform: scale(0.85); }
      50% { opacity: 1; transform: scale(1.1); }
    }

    /* Emanating signal arcs */
    .signal {
      position: absolute;
      z-index: 1;
      top: 50%;
      left: 50%;
      width: 64px;
      height: 64px;
      margin: -32px 0 0 -32px;
      border-radius: 50%;
      border: 1.5px solid var(--accent);
      opacity: 0;
      animation: signal-ring 2.8s ease-out infinite;
    }
    .signal.s2 { animation-delay: 0.9s; }
    .signal.s3 { animation-delay: 1.8s; }
    .is-connecting .signal { animation-duration: 1.8s; }

    @keyframes signal-ring {
      0% { opacity: 0.5; transform: scale(0.55); }
      80% { opacity: 0; }
      100% { opacity: 0; transform: scale(1.7); }
    }

    .unit-labels {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 1px;
    }
    .unit-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-primary);
      letter-spacing: -0.01em;
    }
    .unit-sub {
      font-size: 10px;
      color: var(--text-tertiary);
      font-weight: 500;
    }

    @media (prefers-reduced-motion: reduce) {
      .signal, .status-led { animation: none !important; }
    }
  `],
})
export class CeragonUnitComponent {
  type = input<UnitType>('radio');
  state = input<UnitState>('live');
  /** Optional product image, e.g. "/units/ip20.png" (files live in public/units/). */
  src = input<string | null>(null);
  label = input('');
  sublabel = input('');
  accent = input('#c93545');

  protected readonly ports = [0, 1, 2, 3, 4, 5];
}
