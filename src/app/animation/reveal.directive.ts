import { Directive, ElementRef, inject, input, OnDestroy, OnInit } from '@angular/core';
import { animate, inView } from 'motion';

/**
 * Scroll-choreographed reveal. Elements start hidden and animate in when they
 * enter the viewport, using a shared cinematic easing curve. Honors the user's
 * reduced-motion preference by skipping the animation entirely.
 *
 * Usage: <div appReveal>           // default
 *        <div [appReveal]="0.15">  // 0.15s delay
 */
@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealDirective implements OnInit, OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Delay before the reveal starts, in seconds. */
  delay = input(0, { alias: 'appReveal' });
  /** Vertical travel distance in px. */
  y = input(26);
  /** Animation duration in seconds. */
  duration = input(0.75);
  /** How much of the element must be visible before triggering (0-1). */
  amount = input(0.25);

  private cancel?: () => void;

  ngOnInit(): void {
    const node = this.el.nativeElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce) {
      node.style.opacity = '1';
      node.style.transform = 'none';
      return;
    }

    node.style.opacity = '0';
    node.style.transform = `translateY(${this.y()}px)`;
    node.style.willChange = 'opacity, transform';

    this.cancel = inView(
      node,
      () => {
        animate(
          node,
          { opacity: [0, 1], y: [this.y(), 0] },
          { duration: this.duration(), delay: this.delay(), ease: [0.22, 1, 0.36, 1] },
        ).finished.then(() => {
          node.style.willChange = 'auto';
        });
        // Reveal once, then stop observing.
        this.cancel?.();
      },
      { amount: this.amount() },
    );
  }

  ngOnDestroy(): void {
    this.cancel?.();
  }
}
