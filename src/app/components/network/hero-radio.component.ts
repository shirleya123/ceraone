import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Hero showpiece: the Ceragon IP-20 radio as a real 3D object that performs a
 * full 360° turntable rotation. The front/back faces use the keyed product
 * illustration; the flanks are finned metal so the body reads as solid as it
 * turns. Signal waves radiate from the unit.
 */
@Component({
  selector: 'app-hero-radio',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stage">
      <div class="glow"></div>

      <span class="wave w1"></span>
      <span class="wave w2"></span>
      <span class="wave w3"></span>

      <div class="scene">
        <div class="ip20">
          <div class="face front"><img [src]="src()" alt="Ceragon IP-20 radio" /></div>
          <div class="face back"><img [src]="src()" alt="" /></div>
          <div class="face right"><img [src]="sideSrc()" alt="" /></div>
          <div class="face left"><img [src]="sideSrc()" alt="" /></div>
          <div class="face top"></div>
          <div class="face bottom"></div>
        </div>
        <div class="shadow"></div>
      </div>

      <div class="caption">
        <span class="cap-dot"></span>
        IP-20 · live point-to-point link
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }

    .stage {
      position: relative;
      width: 100%;
      max-width: 460px;
      margin: 0 auto;
      aspect-ratio: 1 / 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .glow {
      position: absolute;
      width: 64%;
      height: 64%;
      border-radius: 50%;
      background: radial-gradient(circle, var(--glow-primary) 0%, transparent 68%);
      filter: blur(10px);
    }

    .wave {
      position: absolute;
      width: 170px;
      height: 170px;
      border-radius: 50%;
      border: 1.5px solid rgba(var(--cera-primary-rgb), 0.36);
      opacity: 0;
      animation: wave 3.6s ease-out infinite;
    }
    .wave.w2 { animation-delay: 1.2s; }
    .wave.w3 { animation-delay: 2.4s; }
    @keyframes wave {
      0% { opacity: 0.5; transform: scale(0.55); }
      80% { opacity: 0; }
      100% { opacity: 0; transform: scale(2.2); }
    }

    /* 3D turntable */
    .scene {
      position: relative;
      width: 178px;
      height: 182px;
      perspective: 1250px;
      z-index: 2;
    }
    .ip20 {
      position: relative;
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      animation: turntable 13s linear infinite, bob 6s ease-in-out infinite;
    }
    @keyframes turntable {
      from { transform: rotateX(-14deg) rotateY(0deg); }
      to   { transform: rotateX(-14deg) rotateY(360deg); }
    }
    /* gentle vertical bob layered on the scene wrapper */
    @keyframes bob { 0%,100% { translate: 0 0; } 50% { translate: 0 -12px; } }

    .face { position: absolute; top: 50%; left: 50%; }

    .front  { width: 178px; height: 182px; transform: translate(-50%, -50%) translateZ(29px); }
    .back   { width: 178px; height: 182px; transform: translate(-50%, -50%) rotateY(180deg) translateZ(29px); }
    .right  { width: 57px;  height: 182px; transform: translate(-50%, -50%) rotateY(90deg) translateZ(86px); }
    .left   { width: 57px;  height: 182px; transform: translate(-50%, -50%) rotateY(-90deg) translateZ(86px); }
    .top    { width: 178px; height: 57px;  transform: translate(-50%, -50%) rotateX(90deg) translateZ(91px); }
    .bottom { width: 178px; height: 57px;  transform: translate(-50%, -50%) rotateX(-90deg) translateZ(91px); }

    .face img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .front img { filter: drop-shadow(0 18px 22px rgba(0, 0, 0, 0.26)); }
    .back img { transform: scaleX(-1); }

    /* rounded-edge shading so the front blends into the flanks (no flat seam) */
    .front::before, .front::after,
    .back::before, .back::after {
      content: '';
      position: absolute;
      top: 6px; bottom: 6px;
      width: 16px;
      z-index: 2;
      pointer-events: none;
    }
    .front::before, .back::before { left: 0; background: linear-gradient(90deg, rgba(40,34,30,0.28), transparent); border-radius: 8px 0 0 8px; }
    .front::after, .back::after { right: 0; background: linear-gradient(270deg, rgba(40,34,30,0.28), transparent); border-radius: 0 8px 8px 0; }

    /* real molded side flanks from the side render */
    .right img, .left img { object-fit: cover; }
    .left img { transform: scaleX(-1); }
    /* form shading on the flanks to give the body roundness */
    .right::after, .left::after {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 2;
      pointer-events: none;
      background: linear-gradient(90deg, rgba(0,0,0,0.22), rgba(255,255,255,0.05) 42%, rgba(255,255,255,0.05) 58%, rgba(0,0,0,0.22));
    }

    /* thin top/bottom caps */
    .top {
      border-radius: 2px;
      background: linear-gradient(180deg, #f3f1ef, #d8d5d1);
    }
    .bottom {
      border-radius: 2px;
      background:
        repeating-linear-gradient(90deg,
          rgba(0,0,0,0.26) 0 2px,
          rgba(255,255,255,0.0) 2px 4px,
          rgba(180,176,171,0.3) 4px 12px),
        linear-gradient(180deg, #b9b5b0, #9d9893);
    }

    .shadow {
      position: absolute;
      left: 50%;
      bottom: -30px;
      width: 150px;
      height: 24px;
      transform: translateX(-50%);
      background: radial-gradient(ellipse, rgba(0,0,0,0.3), transparent 70%);
      filter: blur(3px);
      animation: shadow-breathe 13s ease-in-out infinite;
    }
    @keyframes shadow-breathe {
      0%, 100% { transform: translateX(-50%) scaleX(1); opacity: 0.5; }
      50% { transform: translateX(-50%) scaleX(0.66); opacity: 0.34; }
    }

    .caption {
      position: absolute;
      bottom: 0;
      z-index: 4;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 5px 13px;
      background: var(--glass-bg);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid var(--border-color);
      border-radius: 22px;
      font-size: 11px;
      font-weight: 600;
      color: var(--text-secondary);
      box-shadow: var(--card-shadow);
    }
    .cap-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: #3a9e7e;
      box-shadow: 0 0 8px rgba(58, 158, 126, 0.8);
      animation: led 1.6s ease-in-out infinite;
    }
    @keyframes led { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }

    @media (prefers-reduced-motion: reduce) {
      .ip20, .wave, .cap-dot, .shadow { animation: none !important; }
      .ip20 { transform: rotateX(-12deg) rotateY(-24deg); }
    }
  `],
})
export class HeroRadioComponent {
  /** Front artwork; defaults to the keyed IP-20 illustration. */
  src = input<string>('/units/ip20-front.png');
  /** Side-profile artwork for the flanks. */
  sideSrc = input<string>('/units/ip20-side.png');
}
