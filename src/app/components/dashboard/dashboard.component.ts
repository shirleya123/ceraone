import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../services/theme.service';

interface ModuleCard {
  icon: string;
  title: string;
  subtitle: string;
  description: string;
  status: 'active' | 'beta' | 'coming';
  gradient: string;
  glowColor: string;
  stats?: { label: string; value: string }[];
}

interface ActivityItem {
  icon: string;
  text: string;
  time: string;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  themeService = inject(ThemeService);

  greeting = signal('');
  currentTime = signal('');

  overviewStats = [
    { label: 'Active Projects', value: '24', change: '+3', trend: 'up' },
    { label: 'Links Planned', value: '1,847', change: '+126', trend: 'up' },
    { label: 'Orders in Pipeline', value: '18', change: '+5', trend: 'up' },
    { label: 'Network Uptime', value: '99.7%', change: '+0.2%', trend: 'up' },
  ];

  modules: ModuleCard[] = [
    {
      icon: '⟡',
      title: 'Link Budget',
      subtitle: 'Signal Calculator',
      description: 'Calculate signal strength, path loss, fade margins, and system gain for point-to-point links with real-time visualization.',
      status: 'active',
      gradient: 'linear-gradient(135deg, #c93545, #e05565)',
      glowColor: 'rgba(201, 53, 69, 0.12)',
      stats: [{ label: 'Calculations', value: '2.4K' }, { label: 'Templates', value: '36' }]
    },
    {
      icon: '◈',
      title: 'Area Planner',
      subtitle: 'Multi-Link Analysis',
      description: 'Plan coverage areas with multi-link interference modeling, terrain analysis, and automated frequency coordination.',
      status: 'active',
      gradient: 'linear-gradient(135deg, #7c5cbf, #9a7dd4)',
      glowColor: 'rgba(124, 92, 191, 0.12)',
      stats: [{ label: 'Areas', value: '156' }, { label: 'Active Plans', value: '12' }]
    },
    {
      icon: '⬡',
      title: 'Topology Designer',
      subtitle: 'Network Architecture',
      description: 'Design complex network topologies with intelligent algorithms, drag-and-drop canvas, and automatic optimization.',
      status: 'active',
      gradient: 'linear-gradient(135deg, #d4a054, #e0b878)',
      glowColor: 'rgba(212, 160, 84, 0.12)',
      stats: [{ label: 'Topologies', value: '89' }, { label: 'Nodes', value: '1.2K' }]
    },
    {
      icon: '⚙',
      title: 'Configurator',
      subtitle: 'BOM Creator',
      description: 'Configure equipment, generate bills of materials, and create detailed specifications with smart component matching.',
      status: 'beta',
      gradient: 'linear-gradient(135deg, #3a9e7e, #5bbf9c)',
      glowColor: 'rgba(58, 158, 126, 0.12)',
      stats: [{ label: 'BOMs Created', value: '312' }, { label: 'Components', value: '8.5K' }]
    },
    {
      icon: '⊞',
      title: 'Order Engine',
      subtitle: 'Salesforce Pipeline',
      description: 'Seamlessly push configurations to Salesforce, track orders, manage quotes, and monitor the procurement lifecycle.',
      status: 'beta',
      gradient: 'linear-gradient(135deg, #b85c8a, #d07aa6)',
      glowColor: 'rgba(184, 92, 138, 0.12)',
      stats: [{ label: 'Orders', value: '67' }, { label: 'Revenue', value: '$2.1M' }]
    },
    {
      icon: '⟐',
      title: 'Deployment',
      subtitle: 'Install & Monitor',
      description: 'Guide field teams through installation, validate configurations remotely, and monitor link performance post-deployment.',
      status: 'coming',
      gradient: 'linear-gradient(135deg, #c97835, #e09558)',
      glowColor: 'rgba(201, 120, 53, 0.12)',
    }
  ];

  recentActivity: ActivityItem[] = [
    { icon: '⟡', text: 'Link budget calculated for Site Alpha-7', time: '5m ago', color: '#c93545' },
    { icon: '⊞', text: 'Order #1847 pushed to Salesforce', time: '23m ago', color: '#b85c8a' },
    { icon: '◈', text: 'Area plan updated: Downtown Cluster', time: '1h ago', color: '#7c5cbf' },
    { icon: '⬡', text: 'Topology optimized: 12% fewer hops', time: '2h ago', color: '#d4a054' },
    { icon: '⚙', text: 'BOM generated for Project Meridian', time: '3h ago', color: '#3a9e7e' },
  ];

  ngOnInit(): void {
    this.updateGreeting();
    this.updateTime();
    setInterval(() => this.updateTime(), 60000);
  }

  private updateGreeting(): void {
    const hour = new Date().getHours();
    if (hour < 12) this.greeting.set('Good morning');
    else if (hour < 17) this.greeting.set('Good afternoon');
    else this.greeting.set('Good evening');
  }

  private updateTime(): void {
    this.currentTime.set(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
  }
}
