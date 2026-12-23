import { Routes } from '@angular/router';
import { Landing } from "./features/landing/landing";
import { NotFound } from "./features/not-found/not-found";
import { Login } from "./features/auth/login/login";
import { Register } from "./features/auth/register/register";
import { Village } from "./features/village/village";
import { guestGuard } from "./core/guards/guest.guard";
import { authGuard } from "./core/guards/auth.guard";
import { unsavedChangesGuard } from "./core/guards/unsaved-changes.guard";
import { PlacePanel } from './features/village/place-panel/place-panel';


export const routes: Routes = [
    { path: '', component: Landing },
    { path: 'login', component: Login, canActivate: [guestGuard] },
    { path: 'register', component: Register, canActivate: [guestGuard], canDeactivate: [unsavedChangesGuard] },
    {
        path: 'village',
        component: Village,
        canActivate: [authGuard],
        children: [
            { path: ':place', component: PlacePanel }
        ]
    },
     { path: 'stats', loadComponent: () => import('./features/stats/stats').then(m => m.Stats), canActivate: [authGuard] },
    { path: '**', component: NotFound },
];