import type { UserRole } from '@/lib/types/database'

export type NavItem = {
  href: string
  label: string
  /** Short helper text shown on dashboard cards. */
  description: string
}

const farmerNav: NavItem[] = [
  {
    href: '/app',
    label: 'Dashboard',
    description: 'Your overview and quick links.',
  },
  {
    href: '/app/catalogue',
    label: 'Browse stock',
    description: 'Live products and quantities from partner stores.',
  },
  {
    href: '/app/reservations',
    label: 'My reservations',
    description: 'Pickup holds — available in a later step.',
  },
  {
    href: '/app/sell-produce',
    label: 'Sell produce',
    description: 'List your harvest — coming later.',
  },
  {
    href: '/app/profile',
    label: 'Profile',
    description: 'Your name, phone and state.',
  },
]

const staffNav: NavItem[] = [
  {
    href: '/app/staff',
    label: 'Staff dashboard',
    description: 'Store summary for your account.',
  },
  {
    href: '/app/staff/products',
    label: 'Manage products',
    description: 'Add, edit and deactivate store products.',
  },
  {
    href: '/app/staff/stock',
    label: 'View stock',
    description: 'Read-only stock levels for your store.',
  },
  {
    href: '/app/reservations',
    label: 'Reservations',
    description: 'Customer pickups — available in a later step.',
  },
  {
    href: '/app/profile',
    label: 'Profile',
    description: 'Your name, phone and state.',
  },
]

export function navigationForRole(role: UserRole): NavItem[] {
  return role === 'staff' ? staffNav : farmerNav
}

export function isActivePath(pathname: string, href: string): boolean {
  if (href === '/app' || href === '/app/staff') return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}
