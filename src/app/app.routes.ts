import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'app', component: DashboardComponent },
  {
    path: 'lbc',
    loadComponent: () => import('./features/lbc/lbc-page.component').then(m => m.LbcPageComponent),
  },
  { path: '**', redirectTo: '' }
];
