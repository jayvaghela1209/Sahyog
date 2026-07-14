import { lazy } from 'react';
import { Routes, Route } from 'react-router';
import PublicLayout from '@/layouts/PublicLayout';
import AuthLayout from '@/layouts/AuthLayout';
import AppShell from '@/layouts/AppShell';
import { ProtectedRoute, RoleGuard, RoleHomeRedirect } from '@/components/shared/ProtectedRoute';

// ------- Public -------
const Landing = lazy(() => import('@/features/public/pages/Landing'));
const About = lazy(() => import('@/features/public/pages/About'));
const Features = lazy(() => import('@/features/public/pages/Features'));
const HowItWorks = lazy(() => import('@/features/public/pages/HowItWorks'));
const CsrSolutions = lazy(() => import('@/features/public/pages/CsrSolutions'));
const ForNgos = lazy(() => import('@/features/public/pages/ForNgos'));
const ForVolunteers = lazy(() => import('@/features/public/pages/ForVolunteers'));
const ForCompanies = lazy(() => import('@/features/public/pages/ForCompanies'));
const Pricing = lazy(() => import('@/features/public/pages/Pricing'));
const Faqs = lazy(() => import('@/features/public/pages/Faqs'));
const Blog = lazy(() => import('@/features/public/pages/Blog'));
const BlogPost = lazy(() => import('@/features/public/pages/BlogPost'));
const Careers = lazy(() => import('@/features/public/pages/Careers'));
const Contact = lazy(() => import('@/features/public/pages/Contact'));
const Privacy = lazy(() => import('@/features/public/pages/Privacy'));
const Terms = lazy(() => import('@/features/public/pages/Terms'));
const CertificateVerify = lazy(() => import('@/features/public/pages/CertificateVerify'));
const ExploreDemo = lazy(() => import('@/features/public/pages/ExploreDemo'));
const NotFound = lazy(() => import('@/features/public/pages/NotFound'));

// ------- Auth -------
const Login = lazy(() => import('@/features/auth/pages/Login'));
const Signup = lazy(() => import('@/features/auth/pages/Signup'));
const ForgotPassword = lazy(() => import('@/features/auth/pages/ForgotPassword'));
const Otp = lazy(() => import('@/features/auth/pages/Otp'));
const ResetPassword = lazy(() => import('@/features/auth/pages/ResetPassword'));
const RoleSelection = lazy(() => import('@/features/auth/pages/RoleSelection'));
const Welcome = lazy(() => import('@/features/auth/pages/Welcome'));

// ------- Shared in-app pages -------
const NotificationsPage = lazy(() => import('@/components/shared/pages/NotificationsPage'));
const MessagesPage = lazy(() => import('@/components/shared/pages/MessagesPage'));
const SettingsPage = lazy(() => import('@/components/shared/pages/SettingsPage'));

// ------- Volunteer -------
const VolDashboard = lazy(() => import('@/features/volunteer/pages/Dashboard'));
const VolProfile = lazy(() => import('@/features/volunteer/pages/Profile'));
const VolBrowseNgos = lazy(() => import('@/features/volunteer/pages/BrowseNgos'));
const VolNgoDetail = lazy(() => import('@/features/volunteer/pages/NgoDetail'));
const VolBrowseEvents = lazy(() => import('@/features/volunteer/pages/BrowseEvents'));
const VolEventDetail = lazy(() => import('@/features/volunteer/pages/EventDetail'));
const VolApplications = lazy(() => import('@/features/volunteer/pages/MyApplications'));
const VolAttendance = lazy(() => import('@/features/volunteer/pages/Attendance'));
const VolCertificates = lazy(() => import('@/features/volunteer/pages/Certificates'));
const VolLeaderboard = lazy(() => import('@/features/volunteer/pages/Leaderboard'));
const VolCalendar = lazy(() => import('@/features/volunteer/pages/Calendar'));
const VolBookmarks = lazy(() => import('@/features/volunteer/pages/Bookmarks'));
const VolAnalytics = lazy(() => import('@/features/volunteer/pages/Analytics'));

// ------- NGO -------
const NgoDashboard = lazy(() => import('@/features/ngo/pages/Dashboard'));
const NgoOrgProfile = lazy(() => import('@/features/ngo/pages/OrgProfile'));
const NgoVerification = lazy(() => import('@/features/ngo/pages/Verification'));
const NgoEvents = lazy(() => import('@/features/ngo/pages/Events'));
const NgoEventDetail = lazy(() => import('@/features/ngo/pages/EventDetail'));
const NgoPostRequirement = lazy(() => import('@/features/ngo/pages/PostRequirement'));
const NgoRequirements = lazy(() => import('@/features/ngo/pages/Requirements'));
const NgoApplicants = lazy(() => import('@/features/ngo/pages/Applicants'));
const NgoAttendance = lazy(() => import('@/features/ngo/pages/Attendance'));
const NgoVolunteers = lazy(() => import('@/features/ngo/pages/Volunteers'));
const NgoReviews = lazy(() => import('@/features/ngo/pages/Reviews'));
const NgoCertificates = lazy(() => import('@/features/ngo/pages/Certificates'));
const NgoDonations = lazy(() => import('@/features/ngo/pages/Donations'));
const NgoAnalytics = lazy(() => import('@/features/ngo/pages/Analytics'));

// ------- Corporate -------
const CorpDashboard = lazy(() => import('@/features/corporate/pages/Dashboard'));
const CorpCsrOverview = lazy(() => import('@/features/corporate/pages/CsrOverview'));
const CorpBrowseNgos = lazy(() => import('@/features/corporate/pages/BrowseNgos'));
const CorpEmployees = lazy(() => import('@/features/corporate/pages/Employees'));
const CorpCampaigns = lazy(() => import('@/features/corporate/pages/Campaigns'));
const CorpCampaignDetail = lazy(() => import('@/features/corporate/pages/CampaignDetail'));
const CorpFunding = lazy(() => import('@/features/corporate/pages/Funding'));
const CorpReports = lazy(() => import('@/features/corporate/pages/Reports'));
const CorpDownloads = lazy(() => import('@/features/corporate/pages/Downloads'));
const CorpAnalytics = lazy(() => import('@/features/corporate/pages/Analytics'));

// ------- Admin -------
const AdminDashboard = lazy(() => import('@/features/admin/pages/Dashboard'));
const AdminMetrics = lazy(() => import('@/features/admin/pages/Metrics'));
const AdminUsers = lazy(() => import('@/features/admin/pages/Users'));
const AdminNgos = lazy(() => import('@/features/admin/pages/Ngos'));
const AdminCompanies = lazy(() => import('@/features/admin/pages/Companies'));
const AdminEvents = lazy(() => import('@/features/admin/pages/Events'));
const AdminCertificates = lazy(() => import('@/features/admin/pages/Certificates'));
const AdminReports = lazy(() => import('@/features/admin/pages/Reports'));
const AdminModeration = lazy(() => import('@/features/admin/pages/Moderation'));
const AdminFlags = lazy(() => import('@/features/admin/pages/Flags'));
const AdminLogs = lazy(() => import('@/features/admin/pages/Logs'));
const AdminAnalytics = lazy(() => import('@/features/admin/pages/Analytics'));

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Landing />} />
        <Route path="about" element={<About />} />
        <Route path="features" element={<Features />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="csr-solutions" element={<CsrSolutions />} />
        <Route path="for-ngos" element={<ForNgos />} />
        <Route path="for-volunteers" element={<ForVolunteers />} />
        <Route path="for-companies" element={<ForCompanies />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="faqs" element={<Faqs />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<BlogPost />} />
        <Route path="careers" element={<Careers />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="verify/:code?" element={<CertificateVerify />} />
        <Route path="explore" element={<ExploreDemo />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="otp" element={<Otp />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="role-selection" element={<RoleSelection />} />
        <Route path="welcome" element={<Welcome />} />
      </Route>

      <Route path="app" element={<ProtectedRoute />}>
        <Route index element={<RoleHomeRedirect />} />

        <Route element={<RoleGuard role="volunteer" />}>
          <Route path="volunteer" element={<AppShell />}>
            <Route index element={<VolDashboard />} />
            <Route path="profile" element={<VolProfile />} />
            <Route path="ngos" element={<VolBrowseNgos />} />
            <Route path="ngos/:id" element={<VolNgoDetail />} />
            <Route path="events" element={<VolBrowseEvents />} />
            <Route path="events/:id" element={<VolEventDetail />} />
            <Route path="applications" element={<VolApplications />} />
            <Route path="attendance" element={<VolAttendance />} />
            <Route path="certificates" element={<VolCertificates />} />
            <Route path="leaderboard" element={<VolLeaderboard />} />
            <Route path="calendar" element={<VolCalendar />} />
            <Route path="bookmarks" element={<VolBookmarks />} />
            <Route path="analytics" element={<VolAnalytics />} />
            <Route path="messages/:conversationId?" element={<MessagesPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route element={<RoleGuard role="ngo" />}>
          <Route path="ngo" element={<AppShell />}>
            <Route index element={<NgoDashboard />} />
            <Route path="profile" element={<NgoOrgProfile />} />
            <Route path="verification" element={<NgoVerification />} />
            <Route path="events" element={<NgoEvents />} />
            <Route path="events/:id" element={<NgoEventDetail />} />
            <Route path="requirements/new" element={<NgoPostRequirement />} />
            <Route path="requirements" element={<NgoRequirements />} />
            <Route path="applicants" element={<NgoApplicants />} />
            <Route path="attendance" element={<NgoAttendance />} />
            <Route path="volunteers" element={<NgoVolunteers />} />
            <Route path="reviews" element={<NgoReviews />} />
            <Route path="certificates" element={<NgoCertificates />} />
            <Route path="donations" element={<NgoDonations />} />
            <Route path="analytics" element={<NgoAnalytics />} />
            <Route path="messages/:conversationId?" element={<MessagesPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route element={<RoleGuard role="corporate" />}>
          <Route path="corporate" element={<AppShell />}>
            <Route index element={<CorpDashboard />} />
            <Route path="csr" element={<CorpCsrOverview />} />
            <Route path="ngos" element={<CorpBrowseNgos />} />
            <Route path="employees" element={<CorpEmployees />} />
            <Route path="campaigns" element={<CorpCampaigns />} />
            <Route path="campaigns/:id" element={<CorpCampaignDetail />} />
            <Route path="funding" element={<CorpFunding />} />
            <Route path="reports" element={<CorpReports />} />
            <Route path="downloads" element={<CorpDownloads />} />
            <Route path="analytics" element={<CorpAnalytics />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route element={<RoleGuard role="admin" />}>
          <Route path="admin" element={<AppShell />}>
            <Route index element={<AdminDashboard />} />
            <Route path="metrics" element={<AdminMetrics />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="ngos" element={<AdminNgos />} />
            <Route path="companies" element={<AdminCompanies />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="certificates" element={<AdminCertificates />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="moderation" element={<AdminModeration />} />
            <Route path="flags" element={<AdminFlags />} />
            <Route path="logs" element={<AdminLogs />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
