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
    href: '/app/marketplace',
    label: 'Marketplace',
    description: 'Browse active produce listings.',
  },
  {
    href: '/app/reservations',
    label: 'My orders',
    description: 'Order history and payment status.',
  },
  {
    href: '/app/sell-produce',
    label: 'Sell produce',
    description: 'Publish and manage produce listings.',
  },
  { href: '/app/earnings', label: 'Sales & payouts', description: 'Track your sales, commission and payout requests.' },
  {
    href: '/app/profile',
    label: 'Profile',
    description: 'Your name, phone and state.',
  },
]

const staffNav: NavItem[] = [
  { href: '/app/marketplace', label: 'Marketplace', description: 'Browse active produce listings.' },
  {
    href: '/app/staff',
    label: 'Manage listings',
    description: 'Review and remove produce listings for your store.',
  },
  {
    href: '/app/staff/orders',
    label: 'Orders',
    description: 'View store orders and payment status.',
  },
  {
    href: '/app/profile',
    label: 'Profile',
    description: 'Your name, phone and state.',
  },
]

export function navigationForRole(role: UserRole): NavItem[] {
  if (role === 'owner') return [...staffNav, { href: '/app/staff/payouts', label: 'Farmer payouts', description: 'Review farmer payout requests and send test transfers.' }]
  return role === 'staff' ? staffNav : farmerNav
}

export function isActivePath(pathname: string, href: string): boolean {
  if (href === '/app' || href === '/app/staff') return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}
