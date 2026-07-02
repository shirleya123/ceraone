import { Component, signal, inject, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { HeroRadioComponent } from '../../components/network/hero-radio.component';
import { ToolNetworkComponent } from '../../components/network/tool-network.component';
import { LifecycleFlowComponent } from '../../components/network/lifecycle-flow.component';
import { RevealDirective } from '../../animation/reveal.directive';
import { CountUpDirective } from '../../animation/count-up.directive';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    HeroRadioComponent,
    ToolNetworkComponent,
    LifecycleFlowComponent,
    RevealDirective,
    CountUpDirective,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  themeService = inject(ThemeService);
  scrolled = signal(false);
  activeSection = signal('');

  modules = [
    {
      icon: '⟡', title: 'Link Budget', tag: 'Plan',
      desc: 'Calculate signal strength, path loss, fade margins, and system gain for point-to-point microwave links.',
      gradient: 'linear-gradient(135deg, #c93545, #e05565)',
    },
    {
      icon: '◈', title: 'Area Planner', tag: 'Plan',
      desc: 'Model multi-link interference, analyze terrain profiles, and automate frequency coordination across coverage zones.',
      gradient: 'linear-gradient(135deg, #7c5cbf, #9a7dd4)',
    },
    {
      icon: '⬡', title: 'Topology Designer', tag: 'Design',
      desc: 'Design complex network architectures with drag-and-drop, intelligent routing algorithms, and automatic optimization.',
      gradient: 'linear-gradient(135deg, #d4a054, #e0b878)',
    },
    {
      icon: '⚙', title: 'Configurator & BOM', tag: 'Configure',
      desc: 'Build equipment configurations, generate bills of materials, and match components with smart product catalogs.',
      gradient: 'linear-gradient(135deg, #3a9e7e, #5bbf9c)',
    },
    {
      icon: '⊞', title: 'Order Engine', tag: 'Order',
      desc: 'Push configurations directly to Salesforce, manage quotes, track procurement, and monitor your order pipeline.',
      gradient: 'linear-gradient(135deg, #b85c8a, #d07aa6)',
    },
    {
      icon: '⟐', title: 'Deployment Console', tag: 'Deploy',
      desc: 'Guide installation teams, validate configurations remotely, commission links, and monitor live performance.',
      gradient: 'linear-gradient(135deg, #c97835, #e09558)',
    },
  ];

  stats = [
    { num: 50, suffix: 'K+', decimals: 0, label: 'Links planned globally' },
    { num: 99.7, suffix: '%', decimals: 1, label: 'Network uptime achieved' },
    { num: 40, suffix: '%', decimals: 0, label: 'Faster time to deployment' },
    { num: 120, suffix: '+', decimals: 0, label: 'Enterprise customers' },
  ];

  ngOnInit(): void {}

  @HostListener('window:scroll', [])
  onScroll(): void {
    this.scrolled.set(window.scrollY > 40);
  }
}
