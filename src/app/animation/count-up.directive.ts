import { Directive, ElementRef, inject, input, OnDestroy, OnInit } from '@angular/core';
import { animate, inView } from 'motion';

/**
 * Animates a number from 0 up to the target value when it scrolls into view.
 * Honors reduced-motion by rendering the final value immediately.
 *
 * Usage: <span [appCountUp]="99.7" suffix="%" [decimals]="1"></span>
 */
@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective implements OnInit, OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef);

  value = input.required<number>({ alias: 'appCountUp' });
  prefix = input('');
  suffix = input('');
  decimals = input(0);
  duration = input(1.6);

  private cancel?: () => void;

  private render(n: number): void {
    const fixed = n.toFixed(this.decimals());
    const withSeparators = Number(fixed).toLocaleString('en-US', {
      minimumFractionDigits: this.decimals(),
      maximumFractionDigits: this.decimals(),
    });
    this.el.nativeElement.textContent = `${this.prefix()}${withSeparators}${this.suffix()}`;
  }

  ngOnInit(): void {
    const target = this.value();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce) {
      this.render(target);
      return;
    }

    this.render(0);
    this.cancel = inView(
      this.el.nativeElement,
      () => {
        animate(0, target, {
          duration: this.duration(),
          ease: [0.16, 1, 0.3, 1],
          onUpdate: (latest) => this.render(latest),
        });
        this.cancel?.();
      },
      { amount: 0.6 },
    );
  }

  ngOnDestroy(): void {
    this.cancel?.();
  }
}
