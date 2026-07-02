import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CeragonUnitComponent } from './ceragon-unit.component';

interface Tool {
  id: string;
  icon: string;
  title: string;
  short: string;
  usage: string;
  color: string;
  x: number;
  y: number;
  path: string;
  offsetPath: string;
}

const CW = 880;
const CH = 600;
const CX = 440;
const CY = 300;
const RX = 330;
const RY = 210;

@Component({
  selector: 'app-tool-network',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CeragonUnitComponent],
  template: `
    <div class="tn">
      <div class="net">
        <!-- beams underlay -->
        <svg class="net-svg" [attr.viewBox]="'0 0 ' + CW + ' ' + CH" preserveAspectRatio="none" aria-hidden="true">
          @for (t of tools; track t.id) {
            <g class="link" [class.dim]="active() && active() !== t.id" [class.hot]="active() === t.id">
              <path class="rail" [attr.d]="t.path"/>
              <path class="beam" [attr.d]="t.path" pathLength="100" [attr.stroke]="t.color"/>
              <circle class="packet" r="3.4" [attr.fill]="t.color"
                      [style.offset-path]="t.offsetPath"
                      [style.animation-delay.s]="-($index * 0.6)"/>
            </g>
          }
        </svg>

        <!-- center: ready-to-unify 2-end link -->
        <div class="hub" [style.left.%]="pct(CX, CW)" [style.top.%]="pct(CY, CH)" [class.engaged]="!!active()">
          <div class="hub-card">
            <div class="hub-link">
              <app-ceragon-unit type="radio" state="live" accent="#c93545" />
              <div class="hub-wire">
                <span class="hub-pulse"></span>
              </div>
              <app-ceragon-unit type="dish" state="live" accent="#7c5cbf" />
            </div>
            <div class="hub-text">
              <span class="hub-brand">CeraOne</span>
              <span class="hub-tag">{{ active() ? 'Unifying ' + activeTitle() : 'Ready to unify' }}</span>
            </div>
          </div>
        </div>

        <!-- tool nodes -->
        @for (t of tools; track t.id) {
          <button class="tool"
                  [style.left.%]="pct(t.x, CW)"
                  [style.top.%]="pct(t.y, CH)"
                  [class.active]="active() === t.id"
                  [class.faded]="active() && active() !== t.id"
                  [style.--clr]="t.color"
                  (mouseenter)="active.set(t.id)"
                  (mouseleave)="active.set(null)"
                  (focusin)="active.set(t.id)"
                  (focusout)="active.set(null)"
                  type="button">
            <span class="tool-icon">{{ t.icon }}</span>
            <span class="tool-meta">
              <span class="tool-title">{{ t.title }}</span>
              <span class="tool-short">{{ t.short }}</span>
            </span>
          </button>
        }
      </div>

      <!-- usage detail -->
      <div class="detail" [class.is-tool]="!!active()">
        @if (activeTool(); as t) {
          <span class="detail-eyebrow" [style.color]="t.color">{{ t.title }}</span>
          <p class="detail-text">{{ t.usage }}</p>
        } @else {
          <span class="detail-eyebrow">One platform</span>
          <p class="detail-text">
            Every tool feeds a single connected workspace — hover a module to see how it
            works, then unify two endpoints into one live, managed link.
          </p>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; }

    .tn { width: 100%; max-width: 880px; margin: 0 auto; }

    .net {
      position: relative;
      width: 100%;
      aspect-ratio: 880 / 600;
    }

    .net-svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }

    .link { transition: opacity 0.35s ease; }
    .link.dim { opacity: 0.12; }

    .rail { fill: none; stroke: var(--border-color); stroke-width: 1.5; }
    .hot .rail { stroke: color-mix(in srgb, var(--text-tertiary) 70%, transparent); }

    .beam {
      fill: none;
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-dasharray: 14 86;
      stroke-dashoffset: 100;
      opacity: 0.35;
      animation: beam-travel 2.6s linear infinite;
      filter: drop-shadow(0 0 4px currentColor);
    }
    .hot .beam { opacity: 1; stroke-width: 3.5; stroke-dasharray: 26 74; }
    @keyframes beam-travel { to { stroke-dashoffset: 0; } }

    .packet {
      offset-distance: 0%;
      animation: packet-travel 2.6s linear infinite;
      filter: drop-shadow(0 0 5px currentColor);
      opacity: 0.5;
    }
    .hot .packet { opacity: 1; }
    @keyframes packet-travel { to { offset-distance: 100%; } }

    /* center hub */
    .hub {
      position: absolute;
      transform: translate(-50%, -50%);
      z-index: 4;
    }
    .hub-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 20px 26px;
      background: var(--glass-bg);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid var(--border-color);
      border-radius: 20px;
      box-shadow: var(--card-shadow-hover);
      transition: border-color 0.35s ease, box-shadow 0.35s ease, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .engaged .hub-card {
      border-color: color-mix(in srgb, var(--cera-primary) 45%, transparent);
      transform: scale(1.02);
    }

    .hub-link { display: flex; align-items: center; gap: 6px; }
    .hub-wire {
      position: relative;
      width: 54px;
      height: 2px;
      background: var(--border-color);
      border-radius: 2px;
      overflow: hidden;
    }
    .hub-pulse {
      position: absolute;
      top: 0; left: 0;
      width: 16px; height: 100%;
      background: linear-gradient(90deg, transparent, var(--cera-primary), transparent);
      animation: wire 1.8s linear infinite;
    }
    @keyframes wire { from { transform: translateX(-20px); } to { transform: translateX(60px); } }

    .hub-text { display: flex; flex-direction: column; align-items: center; gap: 1px; }
    .hub-brand {
      font-size: 16px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--text-primary);
    }
    .hub-tag {
      font-size: 11px;
      font-weight: 600;
      color: var(--cera-primary);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    /* tool nodes */
    .tool {
      position: absolute;
      transform: translate(-50%, -50%);
      z-index: 5;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px 10px 10px;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      box-shadow: var(--card-shadow);
      cursor: pointer;
      font-family: inherit;
      text-align: left;
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease,
                  border-color 0.35s ease, opacity 0.35s ease;
    }
    .tool:hover, .tool.active {
      transform: translate(-50%, -50%) scale(1.06);
      border-color: color-mix(in srgb, var(--clr) 55%, transparent);
      box-shadow: 0 10px 30px color-mix(in srgb, var(--clr) 24%, transparent);
    }
    .tool.faded { opacity: 0.42; }
    .tool:focus-visible { outline: 2px solid var(--clr); outline-offset: 3px; }

    .tool-icon {
      flex-shrink: 0;
      width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 10px;
      font-size: 18px;
      color: #fff;
      background: var(--clr);
    }
    .tool-meta { display: flex; flex-direction: column; gap: 1px; }
    .tool-title { font-size: 13px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.01em; }
    .tool-short { font-size: 10.5px; color: var(--text-tertiary); font-weight: 500; }

    /* detail */
    .detail {
      margin: 28px auto 0;
      max-width: 620px;
      text-align: center;
      min-height: 78px;
    }
    .detail-eyebrow {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-tertiary);
      margin-bottom: 8px;
    }
    .detail-text {
      font-size: 15px;
      line-height: 1.6;
      color: var(--text-secondary);
    }

    @media (prefers-reduced-motion: reduce) {
      .beam, .packet, .hub-pulse { animation: none !important; }
      .beam { stroke-dashoffset: 50; }
    }

    @media (max-width: 760px) {
      .tool { padding: 8px; }
      .tool-meta { display: none; }
      .hub-card { padding: 14px 16px; }
    }
  `],
})
export class ToolNetworkComponent {
  protected readonly CW = CW;
  protected readonly CH = CH;
  protected readonly CX = CX;
  protected readonly CY = CY;

  protected active = signal<string | null>(null);

  private readonly toolDefs = [
    { id: 'link-budget', icon: '⟡', title: 'Link Budget', short: 'Signal Calculator', usage: 'Calculate signal strength, path loss, fade margins and system gain for any point-to-point link in seconds.', color: '#c93545' },
    { id: 'area', icon: '◈', title: 'Area Planner', short: 'Multi-Link Analysis', usage: 'Model multi-link interference, analyze terrain, and auto-coordinate frequencies across a whole coverage area.', color: '#7c5cbf' },
    { id: 'topology', icon: '⬡', title: 'Topology Designer', short: 'Network Architecture', usage: 'Architect resilient topologies with drag-and-drop, intelligent routing, and automatic optimization.', color: '#d4a054' },
    { id: 'configurator', icon: '⚙', title: 'Configurator', short: 'BOM & Config', usage: 'Pick the right Ceragon units and auto-generate a precise, validated bill of materials.', color: '#3a9e7e' },
    { id: 'orders', icon: '⊞', title: 'Order Engine', short: 'Salesforce Pipeline', usage: 'Push configurations straight to Salesforce, manage quotes, and track the full procurement pipeline.', color: '#b85c8a' },
    { id: 'deploy', icon: '⟐', title: 'Deployment', short: 'Install & Monitor', usage: 'Guide field teams through installation, commission links remotely, and monitor live performance.', color: '#c97835' },
  ];

  protected readonly tools: Tool[] = this.toolDefs.map((t, i) => {
    const angle = (-90 + i * 60) * (Math.PI / 180);
    const x = CX + RX * Math.cos(angle);
    const y = CY + RY * Math.sin(angle);
    // gentle inward curve toward the hub
    const mx = (x + CX) / 2;
    const my = (y + CY) / 2;
    const path = `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${CX} ${CY}`;
    return { ...t, x, y, path, offsetPath: `path("${path}")` };
  });

  protected readonly activeTool = computed(() => this.tools.find((t) => t.id === this.active()) ?? null);
  protected readonly activeTitle = computed(() => this.activeTool()?.title ?? '');

  protected pct(value: number, total: number): number {
    return (value / total) * 100;
  }
}
