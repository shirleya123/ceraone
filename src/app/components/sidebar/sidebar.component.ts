import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeService } from '../../services/theme.service';

interface NavItem {
  icon: string;
  label: string;
  route: string;
  badge?: string;
  description: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  themeService = inject(ThemeService);
  collapsed = signal(false);
  activeIndex = signal(0);

  navItems: NavItem[] = [
    { icon: '◎', label: 'Dashboard', route: '/', description: 'Overview & Analytics' },
    { icon: '⟡', label: 'Link Budget', route: '/link-budget', description: 'Signal Calculator' },
    { icon: '◈', label: 'Area Planner', route: '/area-planner', description: 'Multi-Link Analysis' },
    { icon: '⬡', label: 'Topology', route: '/topology', description: 'Network Design' },
    { icon: '⚙', label: 'Configurator', route: '/configurator', description: 'BOM & Config' },
    { icon: '⊞', label: 'Orders', route: '/orders', description: 'Salesforce Pipeline' },
    { icon: '⟐', label: 'Deployment', route: '/deployment', description: 'Install & Monitor' },
  ];

  toggleCollapse(): void {
    this.collapsed.update(c => !c);
  }

  setActive(index: number): void {
    this.activeIndex.set(index);
  }
}
