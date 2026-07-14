import { db } from './db';
import { fakeApi, ApiError } from './fakeApi';
import { useAuthStore } from '@/stores/authStore';
import { roleCan } from '@/constants/permissions';
import { demoAccountFor } from '@/constants/demoAccounts';
import { makeId } from '@/lib/id';
import { logActivity } from './api/activityLogs';

/**
 * The single auth abstraction. Swapping the mock for a real backend means
 * re-implementing these functions against HTTP — nothing else changes.
 * No other module reads roles or credentials directly.
 */

function toSession(user, { demoMode = false } = {}) {
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      profileId: user.profileId,
    },
    role: user.role,
    demoMode,
    loginAt: new Date().toISOString(),
  };
}

function findByEmail(email) {
  return db.all('users').find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase()) ?? null;
}

const loginImpl = (email, password) => {
  const user = findByEmail(email);
  if (!user || user.password !== password) {
    throw new ApiError('Incorrect email or password.', 401);
  }
  if (user.status === 'suspended') {
    throw new ApiError('This account has been suspended. Contact support.', 403);
  }
  const session = toSession(user, { demoMode: user.email.endsWith('@sahayog.com') });
  useAuthStore.getState().setSession(session);
  logActivity(user.id, 'user.login', 'signed in');
  return session;
};

export const authService = {
  login: fakeApi(({ email, password }) => loginImpl(email, password), { safe: true, latency: [500, 900] }),

  /** One-click demo entry used by /explore and the Dev Tools role switcher. */
  demoLogin: fakeApi((role) => {
    const account = demoAccountFor(role);
    if (!account) throw new ApiError('Unknown demo role.', 400);
    return loginImpl(account.email, account.password);
  }, { safe: true, latency: [350, 650] }),

  switchRole: fakeApi((role) => {
    const current = useAuthStore.getState().session;
    if (!current?.demoMode) throw new ApiError('Role switching is only available in demo mode.', 403);
    const account = demoAccountFor(role);
    return loginImpl(account.email, account.password);
  }, { safe: true, latency: [250, 450] }),

  logout() {
    useAuthStore.getState().clearSession();
  },

  getSession() {
    return useAuthStore.getState().session;
  },

  can(permission) {
    const session = useAuthStore.getState().session;
    return session ? roleCan(session.role, permission) : false;
  },

  signup: fakeApi(({ name, email, password, role }) => {
    if (findByEmail(email)) throw new ApiError('An account with this email already exists.', 409);

    let profileId = null;
    if (role === 'volunteer') {
      profileId = makeId('vol');
      db.insert('volunteers', {
        id: profileId, userId: null, name, phone: '', city: '', skills: [], causes: [], bio: '',
        companyId: null, totalHours: 0, eventsCompleted: 0, points: 0, level: 1, badges: [],
        bookmarks: { eventIds: [], ngoIds: [] }, joinedAt: new Date().toISOString(),
      });
    } else if (role === 'ngo') {
      profileId = makeId('ngo');
      db.insert('ngos', {
        id: profileId, userId: null, name, slug: name.toLowerCase().replace(/[^a-z]+/g, '-'),
        city: '', address: '', causes: [], about: '', foundedYear: new Date().getFullYear(),
        website: '', registrationNo: '', contactName: name,
        verification: { status: 'unverified', submittedAt: null, reviewedAt: null, note: null, docs: [] },
        rating: 0, reviewCount: 0, volunteersCount: 0, eventsHosted: 0,
      });
    } else if (role === 'corporate') {
      profileId = makeId('com');
      db.insert('companies', {
        id: profileId, userId: null, name, industry: '', city: '', employeeCount: 0,
        csrBudget: 0, csrSpent: 0, complianceYearEnd: null, focusAreas: [], contactName: name,
        about: '',
      });
    }

    const user = {
      id: makeId('usr'),
      email: email.toLowerCase(),
      password,
      role,
      name,
      profileId,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    db.insert('users', user);
    if (profileId) {
      const collection = role === 'volunteer' ? 'volunteers' : role === 'ngo' ? 'ngos' : 'companies';
      db.update(collection, profileId, { userId: user.id });
    }

    const session = toSession(user);
    useAuthStore.getState().setSession(session);
    return session;
  }, { safe: true, latency: [600, 1100] }),

  /** Mock OTP flow — the "sent" code is always 246810 (shown in the UI hint). */
  requestOtp: fakeApi((email) => {
    if (!findByEmail(email)) throw new ApiError('No account found with this email.', 404);
    return { sent: true, hint: '246810' };
  }, { safe: true, latency: [500, 900] }),

  verifyOtp: fakeApi((code) => {
    if (String(code) !== '246810') throw new ApiError('Invalid code. For this demo, use 246810.', 400);
    return { verified: true };
  }, { safe: true, latency: [350, 700] }),

  resetPassword: fakeApi(({ email, password }) => {
    const user = findByEmail(email);
    if (!user) throw new ApiError('No account found with this email.', 404);
    db.update('users', user.id, { password });
    return { ok: true };
  }, { safe: true, latency: [500, 900] }),

  updateProfileBasics: fakeApi(({ userId, name }) => {
    const user = db.update('users', userId, { name });
    if (!user) throw new ApiError('User not found', 404);
    const session = useAuthStore.getState().session;
    if (session?.user.id === userId) {
      useAuthStore.getState().setSession({ ...session, user: { ...session.user, name } });
    }
    return { ok: true };
  }, { safe: true }),
};
