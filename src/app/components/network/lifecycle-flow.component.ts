import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RevealDirective } from '../../animation/reveal.directive';

interface Stage {
  num: string;
  key: 'plan' | 'design' | 'configure' | 'order' | 'deploy';
  title: string;
  tag: string;
  desc: string;
  color: string;
}

@Component({
  selector: 'app-lifecycle-flow',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective],
  template: `
    <div class="lc-track">
      <div class="lc-baseline"></div>

      @for (stage of stages; track stage.key; let i = $index; let last = $last) {
        <div class="stage" [appReveal]="i * 0.1" [style.--clr]="stage.color">
          @if (!last) { <div class="stage-connector"></div> }

          <div class="mini">
            @switch (stage.key) {
              @case ('plan') {
                <svg viewBox="0 0 140 80" class="mini-svg">
                  <g class="radar">
                    <circle cx="70" cy="42" r="10" fill="none" stroke="var(--clr)" stroke-width="1.5"/>
                    <circle cx="70" cy="42" r="18" fill="none" stroke="var(--clr)" stroke-width="1" class="ping p1"/>
                    <circle cx="70" cy="42" r="26" fill="none" stroke="var(--clr)" stroke-width="1" class="ping p2"/>
                  </g>
                  <circle cx="70" cy="42" r="4" fill="var(--clr)"/>
                </svg>
              }
              @case ('design') {
                <svg viewBox="0 0 140 80" class="mini-svg">
                  <path d="M30 42 L110 42" class="dash-link" stroke="var(--clr)"/>
                  <circle cx="30" cy="42" r="5" fill="var(--bg-secondary)" stroke="var(--clr)" stroke-width="2"/>
                  <circle cx="110" cy="42" r="5" fill="var(--bg-secondary)" stroke="var(--clr)" stroke-width="2"/>
                </svg>
              }
              @case ('configure') {
                <svg viewBox="0 0 140 80" class="mini-svg">
                  <path d="M30 42 L110 42" stroke="var(--clr)" stroke-width="2"/>
                  <circle cx="30" cy="42" r="5" fill="var(--clr)"/>
                  <circle cx="110" cy="42" r="5" fill="var(--clr)"/>
                  <circle cx="70" cy="42" r="11" fill="var(--bg-secondary)" stroke="var(--clr)" stroke-width="1.5" class="gear"/>
                  <circle cx="70" cy="42" r="3.5" fill="var(--clr)"/>
                </svg>
              }
              @case ('order') {
                <svg viewBox="0 0 140 80" class="mini-svg">
                  <path id="lc-order-path" d="M30 42 L110 42" stroke="var(--clr)" stroke-width="2"/>
                  <circle cx="30" cy="42" r="5" fill="var(--clr)"/>
                  <circle cx="110" cy="42" r="5" fill="var(--clr)"/>
                  <circle r="4" fill="var(--clr)" class="order-packet" style="offset-path: path('M30 42 L110 42');"/>
                </svg>
              }
              @case ('deploy') {
                <svg viewBox="0 0 140 80" class="mini-svg">
                  <path d="M34 56 L106 56 M34 56 L70 22 M106 56 L70 22" stroke="#3a9e7e" stroke-width="2" class="live-mesh"/>
                  <circle cx="34" cy="56" r="5" fill="#3a9e7e"/>
                  <circle cx="106" cy="56" r="5" fill="#3a9e7e"/>
                  <circle cx="70" cy="22" r="5" fill="#3a9e7e"/>
                  <circle cx="70" cy="22" r="11" fill="none" stroke="#3a9e7e" stroke-width="1" class="ping p1"/>
                </svg>
              }
            }
          </div>

          <div class="stage-marker"><span>{{ stage.num }}</span></div>
          <span class="stage-tag">{{ stage.tag }}</span>
          <h3 class="stage-title">{{ stage.title }}</h3>
          <p class="stage-desc">{{ stage.desc }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .lc-track {
      position: relative;
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 16px;
    }

    .lc-baseline {
      position: absolute;
      top: 130px;
      left: 10%;
      right: 10%;
      height: 2px;
      background: linear-gradient(90deg, transparent, var(--border-color) 12%, var(--border-color) 88%, transparent);
      z-index: 0;
    }

    .stage {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      z-index: 1;
    }

    .stage-connector {
      position: absolute;
      top: 130px;
      left: 50%;
      width: 100%;
      height: 2px;
      overflow: hidden;
      z-index: 0;
    }
    .stage-connector::after {
      content: '';
      position: absolute;
      inset: 0;
      width: 100%;
      background: linear-gradient(90deg, var(--clr), color-mix(in srgb, var(--clr) 20%, transparent));
      transform: scaleX(0);
      transform-origin: left;
      animation: connector-grow 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      animation-delay: 0.35s;
    }
    @keyframes connector-grow { to { transform: scaleX(1); } }

    .mini {
      width: 132px;
      height: 76px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      box-shadow: var(--card-shadow);
    }
    .mini-svg { width: 100%; height: 100%; }

    .stage-marker {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 700;
      color: #fff;
      background: var(--clr);
      box-shadow: 0 6px 16px color-mix(in srgb, var(--clr) 35%, transparent);
      margin-bottom: 14px;
    }

    .stage-tag {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--clr);
      margin-bottom: 4px;
    }
    .stage-title {
      font-size: 17px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 6px;
    }
    .stage-desc {
      font-size: 12.5px;
      line-height: 1.55;
      color: var(--text-secondary);
      max-width: 200px;
    }

    /* mini animations */
    .ping { transform-origin: center; transform-box: fill-box; opacity: 0; animation: ping 2.6s ease-out infinite; }
    .ping.p2 { animation-delay: 1.3s; }
    @keyframes ping {
      0% { opacity: 0.6; transform: scale(0.4); }
      80% { opacity: 0; }
      100% { opacity: 0; transform: scale(1.25); }
    }

    .dash-link {
      fill: none;
      stroke-width: 2;
      stroke-dasharray: 5 5;
      stroke-dashoffset: 80;
      animation: draw 1.2s ease-out forwards;
      animation-delay: 0.4s;
    }
    @keyframes draw { to { stroke-dashoffset: 0; } }

    .gear { transform-origin: center; transform-box: fill-box; animation: spin 6s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .order-packet { offset-distance: 0%; animation: order-travel 2.2s cubic-bezier(0.5, 0, 0.5, 1) infinite; }
    @keyframes order-travel { to { offset-distance: 100%; } }

    .live-mesh { filter: drop-shadow(0 0 3px rgba(58, 158, 126, 0.5)); }

    @media (prefers-reduced-motion: reduce) {
      .ping, .gear, .order-packet, .stage-connector::after { animation: none !important; }
      .stage-connector::after { transform: scaleX(1); }
      .dash-link { stroke-dashoffset: 0; animation: none; }
    }

    @media (max-width: 900px) {
      .lc-track { grid-template-columns: repeat(2, 1fr); gap: 32px 16px; }
      .lc-baseline, .stage-connector { display: none; }
    }
    @media (max-width: 520px) {
      .lc-track { grid-template-columns: 1fr; }
    }
  `],
})
export class LifecycleFlowComponent {
  protected readonly stages: Stage[] = [
    { num: '01', key: 'plan', title: 'Plan', tag: 'Link Budget & Area', desc: 'Calculate signal strength, path loss and fade margins, then map coverage across the area.', color: '#c93545' },
    { num: '02', key: 'design', title: 'Design', tag: 'Topology', desc: 'Lay out nodes and links, model interference, and architect the network for resilience.', color: '#7c5cbf' },
    { num: '03', key: 'configure', title: 'Configure', tag: 'Equipment & BOM', desc: 'Select Ceragon units, generate the bill of materials, and lock the configuration.', color: '#d4a054' },
    { num: '04', key: 'order', title: 'Order', tag: 'Salesforce', desc: 'Push the configuration to Salesforce, manage quotes, and track procurement.', color: '#3a9e7e' },
    { num: '05', key: 'deploy', title: 'Deploy', tag: 'Install & Monitor', desc: 'Guide installation, commission links, and monitor live performance in real time.', color: '#c97835' },
  ];
}
