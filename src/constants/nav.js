import {
  Award, BadgeCheck, Bell, Bookmark, Briefcase, Building2, CalendarDays, ChartLine,
  ClipboardList, Compass, Download, Flag, FileText, Gauge, HeartHandshake, IndianRupee,
  LayoutDashboard, Megaphone, MessageSquare, PlusCircle, ScrollText, Settings, ShieldAlert,
  Star, Target, Trophy, UserCheck, Users,
} from 'lucide-react';
import { PATHS } from './routes';

/**
 * Per-role navigation — the single source that drives the sidebar, the mobile
 * bottom bar (`mobile: true` items) and the command palette's "Go to" section.
 */
export const NAV_CONFIG = {
  volunteer: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', path: PATHS.volunteer.root, icon: LayoutDashboard, end: true, mobile: true },
        { label: 'Calendar', path: PATHS.volunteer.calendar, icon: CalendarDays },
        { label: 'Analytics', path: PATHS.volunteer.analytics, icon: ChartLine },
      ],
    },
    {
      label: 'Discover',
      items: [
        { label: 'Browse Events', path: PATHS.volunteer.events, icon: Compass, mobile: true },
        { label: 'Browse NGOs', path: PATHS.volunteer.ngos, icon: HeartHandshake },
        { label: 'Bookmarks', path: PATHS.volunteer.bookmarks, icon: Bookmark },
      ],
    },
    {
      label: 'My Activity',
      items: [
        { label: 'Applications', path: PATHS.volunteer.applications, icon: ClipboardList, mobile: true },
        { label: 'Attendance', path: PATHS.volunteer.attendance, icon: UserCheck },
        { label: 'Certificates', path: PATHS.volunteer.certificates, icon: Award },
        { label: 'Leaderboard', path: PATHS.volunteer.leaderboard, icon: Trophy },
      ],
    },
    {
      label: 'Account',
      items: [
        { label: 'Messages', path: PATHS.volunteer.messages, icon: MessageSquare, mobile: true },
        { label: 'Notifications', path: PATHS.volunteer.notifications, icon: Bell },
        { label: 'Settings', path: PATHS.volunteer.settings, icon: Settings },
      ],
    },
  ],

  ngo: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', path: PATHS.ngo.root, icon: LayoutDashboard, end: true, mobile: true },
        { label: 'Analytics', path: PATHS.ngo.analytics, icon: ChartLine },
      ],
    },
    {
      label: 'Programs',
      items: [
        { label: 'Events', path: PATHS.ngo.events, icon: CalendarDays, mobile: true },
        { label: 'Post Requirement', path: PATHS.ngo.postRequirement, icon: PlusCircle },
        { label: 'Requirements', path: PATHS.ngo.requirements, icon: ClipboardList },
        { label: 'Applicants', path: PATHS.ngo.applicants, icon: Users, mobile: true },
        { label: 'Attendance', path: PATHS.ngo.attendance, icon: UserCheck },
      ],
    },
    {
      label: 'Organisation',
      items: [
        { label: 'Profile', path: PATHS.ngo.profile, icon: Building2 },
        { label: 'Verification', path: PATHS.ngo.verification, icon: BadgeCheck },
        { label: 'Volunteers', path: PATHS.ngo.volunteers, icon: HeartHandshake },
        { label: 'Reviews', path: PATHS.ngo.reviews, icon: Star },
        { label: 'Certificates', path: PATHS.ngo.certificates, icon: Award },
        { label: 'Donations', path: PATHS.ngo.donations, icon: IndianRupee },
      ],
    },
    {
      label: 'Account',
      items: [
        { label: 'Messages', path: PATHS.ngo.messages, icon: MessageSquare, mobile: true },
        { label: 'Notifications', path: PATHS.ngo.notifications, icon: Bell },
        { label: 'Settings', path: PATHS.ngo.settings, icon: Settings },
      ],
    },
  ],

  corporate: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', path: PATHS.corporate.root, icon: LayoutDashboard, end: true, mobile: true },
        { label: 'CSR Overview', path: PATHS.corporate.csr, icon: Target, mobile: true },
        { label: 'Analytics', path: PATHS.corporate.analytics, icon: ChartLine },
      ],
    },
    {
      label: 'Engage',
      items: [
        { label: 'Browse NGOs', path: PATHS.corporate.ngos, icon: HeartHandshake },
        { label: 'Campaigns', path: PATHS.corporate.campaigns, icon: Megaphone, mobile: true },
        { label: 'Funding', path: PATHS.corporate.funding, icon: IndianRupee },
        { label: 'Employees', path: PATHS.corporate.employees, icon: Users },
      ],
    },
    {
      label: 'Compliance',
      items: [
        { label: 'Reports', path: PATHS.corporate.reports, icon: FileText, mobile: true },
        { label: 'Downloads', path: PATHS.corporate.downloads, icon: Download },
      ],
    },
    {
      label: 'Account',
      items: [
        { label: 'Notifications', path: PATHS.corporate.notifications, icon: Bell },
        { label: 'Settings', path: PATHS.corporate.settings, icon: Settings },
      ],
    },
  ],

  admin: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', path: PATHS.admin.root, icon: LayoutDashboard, end: true, mobile: true },
        { label: 'Platform Metrics', path: PATHS.admin.metrics, icon: Gauge },
        { label: 'Analytics', path: PATHS.admin.analytics, icon: ChartLine, mobile: true },
      ],
    },
    {
      label: 'Registry',
      items: [
        { label: 'Users', path: PATHS.admin.users, icon: Users, mobile: true },
        { label: 'NGOs', path: PATHS.admin.ngos, icon: Building2 },
        { label: 'Companies', path: PATHS.admin.companies, icon: Briefcase },
        { label: 'Events', path: PATHS.admin.events, icon: CalendarDays },
        { label: 'Certificates', path: PATHS.admin.certificates, icon: Award },
      ],
    },
    {
      label: 'Trust & Safety',
      items: [
        { label: 'Moderation', path: PATHS.admin.moderation, icon: ShieldAlert, mobile: true },
        { label: 'Flags', path: PATHS.admin.flags, icon: Flag },
        { label: 'Activity Logs', path: PATHS.admin.logs, icon: ScrollText },
      ],
    },
    {
      label: 'System',
      items: [
        { label: 'Reports', path: PATHS.admin.reports, icon: FileText },
        { label: 'Settings', path: PATHS.admin.settings, icon: Settings },
      ],
    },
  ],
};

export const flatNav = (role) => (NAV_CONFIG[role] ?? []).flatMap((group) => group.items);
export const mobileNav = (role) => flatNav(role).filter((item) => item.mobile).slice(0, 4);
