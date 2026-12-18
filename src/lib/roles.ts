import { redirect } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import {
  Bell,
  Boxes,
  ClipboardList,
  History,
  Home,
  LayoutDashboard,
  MapPin,
  PackageCheck,
  ScanLine,
  Truck,
  Users,
} from 'lucide-react';
import { getSession } from './session';
import type { Role } from './types';

export type HomePath = '/home' | '/hq/shipments' | '/ops';

export function homeFor(role: Role): HomePath {
  if (role === 'LOCATION_STAFF') return '/home';
  if (role === 'HQ_CARDS') return '/hq/shipments';
  return '/ops';
}

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const NAV: Record<Role, NavItem[]> = {
  LOCATION_STAFF: [
    { to: '/home', label: 'Home', icon: Home },
    { to: '/confirm', label: 'Confirm a batch', icon: PackageCheck },
    { to: '/eod', label: "Today's count", icon: ClipboardList },
    { to: '/history', label: 'History', icon: History },
  ],
  HQ_CARDS: [
    { to: '/hq/shipments', label: 'Incoming shipments', icon: Truck },
    { to: '/hq/check-in', label: 'Check in a shipment', icon: ScanLine },
    { to: '/hq/locations', label: 'Locations', icon: MapPin },
  ],
  GTW_OPS: [
    { to: '/ops', label: 'Overview', icon: LayoutDashboard },
    { to: '/ops/orders', label: 'Orders', icon: ClipboardList },
    { to: '/ops/shipments', label: 'Shipments', icon: Truck },
    { to: '/ops/batches', label: 'Batches', icon: Boxes },
    { to: '/ops/alerts', label: 'Alerts', icon: Bell },
    { to: '/hq/locations', label: 'Stock by location', icon: MapPin },
    { to: '/ops/locations', label: 'Locations & thresholds', icon: MapPin },
    { to: '/ops/users', label: 'Users', icon: Users },
  ],
};

/** Route guard for `beforeLoad`: signed out → /login, wrong role → own home. */
export function requireRole(...roles: Role[]) {
  return () => {
    const session = getSession();
    if (!session) throw redirect({ to: '/login' });
    if (!roles.includes(session.user.role)) throw redirect({ to: homeFor(session.user.role) });
  };
}
