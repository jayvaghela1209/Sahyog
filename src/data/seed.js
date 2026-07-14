import { createRng } from '@/lib/rng';
import { dayjs } from '@/lib/date';
import {
  BIO_FRAGMENTS,
  CITIES,
  COMPANY_NAMES,
  EVENT_DESCRIPTIONS,
  EVENT_TITLE_TEMPLATES,
  FIRST_NAMES,
  LAST_NAMES,
  NGO_ABOUT_TEMPLATES,
  NGO_PREFIXES,
  NGO_SUFFIXES,
  REVIEW_SNIPPETS,
  STREETS,
} from './pools';
import { CAUSES, EVENT_CATEGORIES, INDUSTRIES, SKILLS } from '@/constants/enums';

const pad = (n) => String(n).padStart(4, '0');
const id = (prefix, n) => `${prefix}_${pad(n)}`;

const BADGES = [
  { name: 'First Steps', minHours: 1 },
  { name: '10 Hours Club', minHours: 10 },
  { name: '50 Hours Club', minHours: 50 },
  { name: 'Century Club', minHours: 100 },
  { name: 'Community Hero', minHours: 180 },
];

const MESSAGE_SNIPPETS = [
  'Hi! I wanted to check the reporting time for the upcoming event.',
  'Thanks for volunteering with us — looking forward to seeing you!',
  'Is there anything specific I should bring along?',
  'Comfortable clothes and a water bottle are enough. We provide the rest.',
  'Could you share the exact venue location, please?',
  'Sure, I have shared the map link on the event page.',
  'Thank you for the wonderful experience last weekend!',
  'You were a great help — hope to see you at the next drive.',
  'Can I bring a friend along? They are also registered on Sahayog.',
  'Absolutely, just ask them to apply on the event page so we can track attendance.',
  'The certificate for last month’s drive has been issued. Please check your dashboard.',
  'Received, thank you so much!',
];

const FLAG_REASONS = [
  'Misleading event description',
  'Inappropriate review content',
  'Duplicate event listing',
  'Suspected fake attendance claims',
  'Unverified fundraising claims',
  'Spam or promotional content',
];

/**
 * Build the entire demo database. Deterministic for a given seed — the same
 * data (ids, names, certificate codes) is generated on every machine.
 * Dates are anchored to "today" so dashboards always look alive.
 */
export function buildSeed(seedNumber = 20260714) {
  const rng = createRng(seedNumber);
  // Day-level anchor: the same calendar day always yields an identical seed.
  const now = dayjs().startOf('day').add(12, 'hour');
  const iso = (d) => d.toISOString();

  const db = {
    users: [], volunteers: [], ngos: [], companies: [],
    events: [], applications: [], attendance: [], certificates: [],
    notifications: [], conversations: [], messages: [],
    donations: [], campaigns: [], reviews: [], reports: [],
    activityLogs: [], flags: [], analytics: {},
  };

  let userCount = 0;
  function addUser({ email, role, name, profileId, status = 'active', createdAt }) {
    userCount += 1;
    const user = {
      id: id('usr', userCount),
      email,
      password: 'password123',
      role,
      name,
      profileId,
      status,
      createdAt: createdAt ?? rng.date(now.subtract(30, 'month'), now.subtract(1, 'month')),
    };
    db.users.push(user);
    return user;
  }

  /* ---------------------------------- Volunteers ---------------------------------- */

  const usedNames = new Set();
  for (let i = 1; i <= 100; i += 1) {
    const isDemo = i === 1;
    let name = 'Aarav Sharma';
    if (!isDemo) {
      do {
        name = `${rng.pick(FIRST_NAMES)} ${rng.pick(LAST_NAMES)}`;
      } while (usedNames.has(name));
    }
    usedNames.add(name);

    const volunteerId = id('vol', i);
    const joinedAt = isDemo
      ? iso(now.subtract(14, 'month'))
      : rng.date(now.subtract(26, 'month'), now.subtract(2, 'week'));
    const user = addUser({
      email: isDemo ? 'volunteer@sahayog.com' : `${name.toLowerCase().replace(/[^a-z]+/g, '.')}.${i}@example.com`,
      role: 'volunteer',
      name,
      profileId: volunteerId,
      status: !isDemo && rng.bool(0.05) ? rng.pick(['suspended', 'pending']) : 'active',
      createdAt: joinedAt,
    });

    db.volunteers.push({
      id: volunteerId,
      userId: user.id,
      name,
      phone: `+91 9${rng.int(100000000, 999999999)}`,
      city: isDemo ? 'Mumbai' : rng.pick(CITIES),
      skills: rng.sample(SKILLS, rng.int(2, 4)),
      causes: rng.sample(CAUSES, rng.int(2, 3)),
      bio: rng.sample(BIO_FRAGMENTS, rng.int(1, 2)).join(' '),
      companyId: null, // linked after companies are generated
      totalHours: 0,
      eventsCompleted: 0,
      points: 0,
      level: 1,
      badges: [],
      bookmarks: { eventIds: [], ngoIds: [] },
      joinedAt,
    });
  }

  /* ------------------------------------- NGOs ------------------------------------- */

  const ngoNamePool = rng.shuffle(
    NGO_PREFIXES.flatMap((p) => NGO_SUFFIXES.map((s) => `${p} ${s}`))
  );
  for (let i = 1; i <= 50; i += 1) {
    const isDemo = i === 1;
    const name = isDemo ? 'Asha Kiran Foundation' : ngoNamePool[i];
    const ngoId = id('ngo', i);
    const city = isDemo ? 'Mumbai' : rng.pick(CITIES);
    const contact = `${rng.pick(FIRST_NAMES)} ${rng.pick(LAST_NAMES)}`;
    const user = addUser({
      email: isDemo ? 'ngo@sahayog.com' : `contact@${name.toLowerCase().replace(/[^a-z]+/g, '')}.org`,
      role: 'ngo',
      name: isDemo ? 'Meera Krishnan' : contact,
      profileId: ngoId,
    });

    const verificationStatus = isDemo
      ? 'verified'
      : rng.weighted({ verified: 60, pending: 20, unverified: 12, rejected: 8 });

    db.ngos.push({
      id: ngoId,
      userId: user.id,
      name,
      slug: name.toLowerCase().replace(/[^a-z]+/g, '-'),
      city,
      address: `${rng.int(4, 96)}, ${rng.pick(STREETS)}, ${city}`,
      causes: rng.sample(CAUSES, rng.int(2, 3)),
      about: `${name} ${rng.pick(NGO_ABOUT_TEMPLATES)}`,
      foundedYear: rng.int(1995, 2021),
      website: `https://www.${name.toLowerCase().replace(/[^a-z]+/g, '')}.org`,
      registrationNo: `NGO/${rng.int(1998, 2021)}/${rng.int(10000, 99999)}`,
      contactName: isDemo ? 'Meera Krishnan' : contact,
      verification: {
        status: verificationStatus,
        submittedAt:
          verificationStatus === 'unverified' ? null : rng.date(now.subtract(20, 'month'), now.subtract(1, 'month')),
        reviewedAt: ['verified', 'rejected'].includes(verificationStatus)
          ? rng.date(now.subtract(12, 'month'), now.subtract(2, 'week'))
          : null,
        note:
          verificationStatus === 'rejected'
            ? 'Registration certificate could not be validated. Please re-submit a legible copy.'
            : verificationStatus === 'verified'
              ? 'All documents validated against the registry.'
              : null,
        docs:
          verificationStatus === 'unverified'
            ? []
            : ['Registration Certificate.pdf', '80G Tax Exemption.pdf', 'PAN Card.pdf'].slice(0, rng.int(2, 3)),
      },
      rating: 0, // computed from reviews below
      reviewCount: 0,
      volunteersCount: 0, // computed from applications below
      eventsHosted: 0,
    });
  }

  /* ---------------------------------- Companies ----------------------------------- */

  for (let i = 1; i <= 25; i += 1) {
    const isDemo = i === 1;
    const name = COMPANY_NAMES[i - 1];
    const companyId = id('com', i);
    const contact = `${rng.pick(FIRST_NAMES)} ${rng.pick(LAST_NAMES)}`;
    const user = addUser({
      email: isDemo ? 'corporate@sahayog.com' : `csr@${name.toLowerCase().replace(/[^a-z]+/g, '')}.com`,
      role: 'corporate',
      name: isDemo ? 'Rohan Mehta' : contact,
      profileId: companyId,
    });

    db.companies.push({
      id: companyId,
      userId: user.id,
      name,
      industry: rng.pick(INDUSTRIES),
      city: isDemo ? 'Mumbai' : rng.pick(CITIES),
      employeeCount: rng.int(200, 12000),
      csrBudget: rng.int(50, 2000) * 100000, // ₹50L – ₹20Cr
      csrSpent: 0, // computed from donations below
      complianceYearEnd: iso(now.month(2).endOf('month').add(now.month() > 2 ? 1 : 0, 'year')),
      focusAreas: rng.sample(CAUSES, rng.int(2, 3)),
      contactName: isDemo ? 'Rohan Mehta' : contact,
      about: `${name} runs a structured CSR program under Section 135, focused on high-impact community partnerships.`,
    });
  }

  // Link ~40% of volunteers to companies as employees (demo company gets a cohort).
  db.volunteers.forEach((volunteer, index) => {
    if (index === 0) {
      volunteer.companyId = 'com_0001';
    } else if (index < 12) {
      volunteer.companyId = 'com_0001';
    } else if (rng.bool(0.35)) {
      volunteer.companyId = id('com', rng.int(2, 25));
    }
  });

  /* ------------------------------------ Admin -------------------------------------- */

  addUser({
    email: 'admin@sahayog.com',
    role: 'admin',
    name: 'Priya Nair',
    profileId: null,
    createdAt: iso(now.subtract(30, 'month')),
  });
  const adminUser = db.users[db.users.length - 1];

  /* ------------------------------------ Events ------------------------------------- */

  let eventCount = 0;
  function addEvent(ngo, startsAt) {
    eventCount += 1;
    const category = rng.pick(EVENT_CATEGORIES);
    const title = rng.pick(EVENT_TITLE_TEMPLATES[category]);
    const durationHours = rng.int(3, 8);
    const endsAt = startsAt.add(durationHours, 'hour');
    const isPast = endsAt.isBefore(now);
    const status = isPast
      ? rng.weighted({ completed: 88, cancelled: 12 })
      : rng.weighted({ open: 78, draft: 10, closed: 12 });

    const event = {
      id: id('evt', eventCount),
      ngoId: ngo.id,
      title,
      category,
      cause: rng.pick(ngo.causes),
      description: rng.pick(EVENT_DESCRIPTIONS),
      city: ngo.city,
      venue: `${rng.pick(STREETS)}, ${ngo.city}`,
      mode: rng.bool(0.85) ? 'onsite' : 'remote',
      startsAt: iso(startsAt),
      endsAt: iso(endsAt),
      capacity: rng.int(10, 60),
      applicantsCount: 0,
      acceptedCount: 0,
      hoursAwarded: durationHours,
      skillsNeeded: rng.sample(SKILLS, rng.int(1, 3)),
      status,
      isFlagged: false,
      createdAt: iso(startsAt.subtract(rng.int(15, 45), 'day')),
    };
    db.events.push(event);
    ngo.eventsHosted += 1;
    return event;
  }

  // Demo NGO gets a rich spread; the rest are distributed randomly.
  const demoNgo = db.ngos[0];
  for (let i = 0; i < 8; i += 1) {
    addEvent(demoNgo, now.subtract(rng.int(2, 48), 'week').hour(rng.int(8, 15)).minute(0).second(0));
  }
  for (let i = 0; i < 6; i += 1) {
    addEvent(demoNgo, now.add(rng.int(4, 70), 'day').hour(rng.int(8, 15)).minute(0).second(0));
  }
  while (eventCount < 150) {
    const ngo = db.ngos[rng.int(1, db.ngos.length - 1)];
    const offsetDays = rng.int(-360, 90);
    addEvent(ngo, now.add(offsetDays, 'day').hour(rng.int(8, 15)).minute(0).second(0));
  }

  /* --------------------------------- Applications ---------------------------------- */

  let applicationCount = 0;
  const applicationPairs = new Set();

  function addApplication(event, volunteer, forcedStatus) {
    const key = `${event.id}:${volunteer.id}`;
    if (applicationPairs.has(key)) return null;
    applicationPairs.add(key);
    applicationCount += 1;

    const eventStart = dayjs(event.startsAt);
    const isPastEvent = dayjs(event.endsAt).isBefore(now);
    const status =
      forcedStatus ??
      (isPastEvent
        ? rng.weighted({ accepted: 55, rejected: 22, withdrawn: 13, pending: 10 })
        : rng.weighted({ pending: 45, shortlisted: 18, accepted: 30, rejected: 7 }));

    const appliedAt = rng.date(dayjs(event.createdAt), eventStart.subtract(1, 'day'));
    const application = {
      id: id('app', applicationCount),
      eventId: event.id,
      volunteerId: volunteer.id,
      status,
      motivation: 'I would love to contribute my time and skills to this initiative.',
      appliedAt,
      decidedAt: ['pending'].includes(status) ? null : rng.date(dayjs(appliedAt), eventStart),
    };
    db.applications.push(application);
    event.applicantsCount += 1;
    if (['accepted', 'completed'].includes(status)) event.acceptedCount += 1;
    return application;
  }

  const demoVolunteer = db.volunteers[0];
  // Demo volunteer: a rich history — past completed events + upcoming ones.
  const demoPastEvents = db.events.filter((e) => e.status === 'completed').slice(0, 8);
  const demoFutureEvents = db.events.filter((e) => e.status === 'open').slice(0, 4);
  demoPastEvents.forEach((event) => addApplication(event, demoVolunteer, 'accepted'));
  demoFutureEvents.forEach((event, index) =>
    addApplication(event, demoVolunteer, index < 2 ? 'accepted' : 'pending')
  );

  db.events.forEach((event) => {
    if (event.status === 'draft') return;
    const target = event.status === 'completed' ? rng.int(2, 6) : rng.int(1, 6);
    for (let i = 0; i < target && applicationCount < 470; i += 1) {
      addApplication(event, db.volunteers[rng.int(1, db.volunteers.length - 1)]);
    }
  });

  /* ----------------------------- Attendance + certificates ------------------------- */

  let attendanceCount = 0;
  let certificateCount = 0;

  function certCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let block = '';
    for (let i = 0; i < 5; i += 1) block += chars[rng.int(0, chars.length - 1)];
    return `SAH-${now.year()}-${block}`;
  }

  db.applications.forEach((application) => {
    const event = db.events.find((e) => e.id === application.eventId);
    if (!event || event.status !== 'completed' || application.status !== 'accepted') return;

    const roll = rng.weighted({ present: 82, partial: 10, absent: 8 });
    attendanceCount += 1;
    const hours = roll === 'present' ? event.hoursAwarded : roll === 'partial' ? Math.ceil(event.hoursAwarded / 2) : 0;
    const ngo = db.ngos.find((n) => n.id === event.ngoId);

    db.attendance.push({
      id: id('att', attendanceCount),
      eventId: event.id,
      volunteerId: application.volunteerId,
      applicationId: application.id,
      status: roll,
      hours,
      checkIn: roll === 'absent' ? null : event.startsAt,
      checkOut: roll === 'absent' ? null : event.endsAt,
      markedBy: ngo?.userId ?? null,
    });

    if (roll !== 'absent') {
      application.status = 'completed';
      const volunteer = db.volunteers.find((v) => v.id === application.volunteerId);
      volunteer.totalHours += hours;
      volunteer.eventsCompleted += 1;

      if (roll === 'present' || rng.bool(0.5)) {
        certificateCount += 1;
        db.certificates.push({
          id: id('cert', certificateCount),
          code: certCode(),
          volunteerId: volunteer.id,
          eventId: event.id,
          ngoId: event.ngoId,
          hours,
          status: rng.bool(0.96) ? 'valid' : 'revoked',
          issuedAt: rng.date(dayjs(event.endsAt), dayjs(event.endsAt).add(10, 'day')),
          verifyCount: rng.int(0, 6),
        });
      }
    }
  });

  // Volunteer aggregates: points, level, badges; distinct NGO count per volunteer.
  db.volunteers.forEach((volunteer) => {
    volunteer.points = volunteer.totalHours * 10 + volunteer.eventsCompleted * 25;
    volunteer.level = 1 + Math.floor(volunteer.points / 400);
    volunteer.badges = BADGES.filter((b) => volunteer.totalHours >= b.minHours).map((b) => b.name);
    volunteer.bookmarks.eventIds = rng
      .sample(db.events.filter((e) => e.status === 'open'), rng.int(0, 4))
      .map((e) => e.id);
    volunteer.bookmarks.ngoIds = rng.sample(db.ngos, rng.int(0, 3)).map((n) => n.id);
  });

  // NGO volunteer counts from unique completed applications.
  db.ngos.forEach((ngo) => {
    const eventIds = new Set(db.events.filter((e) => e.ngoId === ngo.id).map((e) => e.id));
    const volunteerIds = new Set(
      db.applications.filter((a) => eventIds.has(a.eventId) && a.status === 'completed').map((a) => a.volunteerId)
    );
    ngo.volunteersCount = volunteerIds.size;
  });

  /* ------------------------------------ Reviews ------------------------------------ */

  let reviewCount = 0;
  const reviewed = new Set();
  db.applications
    .filter((a) => a.status === 'completed')
    .forEach((application) => {
      if (reviewCount >= 150 || !rng.bool(0.6)) return;
      const event = db.events.find((e) => e.id === application.eventId);
      const key = `${application.volunteerId}:${event.ngoId}`;
      if (reviewed.has(key)) return;
      reviewed.add(key);
      reviewCount += 1;
      db.reviews.push({
        id: id('rev', reviewCount),
        ngoId: event.ngoId,
        volunteerId: application.volunteerId,
        eventId: event.id,
        rating: Number(rng.weighted({ 5: 45, 4: 35, 3: 15, 2: 4, 1: 1 })),
        text: rng.pick(REVIEW_SNIPPETS),
        isFlagged: rng.bool(0.04),
        createdAt: rng.date(dayjs(event.endsAt), dayjs(event.endsAt).add(20, 'day')),
      });
    });

  db.ngos.forEach((ngo) => {
    const list = db.reviews.filter((r) => r.ngoId === ngo.id);
    ngo.reviewCount = list.length;
    ngo.rating = list.length
      ? Math.round((list.reduce((sum, r) => sum + r.rating, 0) / list.length) * 10) / 10
      : 0;
  });

  /* ------------------------------- Campaigns + donations ---------------------------- */

  const CAMPAIGN_THEMES = [
    'Educate 1000 Children', 'Green City Initiative', 'Healthcare for All', 'Clean Water Mission',
    'Skill India Drive', 'Women at Work', 'Zero Hunger Push', 'Digital Villages Program',
    'Safe Childhood Campaign', 'Rural Health Outreach',
  ];

  for (let i = 1; i <= 20; i += 1) {
    const company = i <= 5 ? db.companies[0] : db.companies[rng.int(1, db.companies.length - 1)];
    const startsAt = rng.date(now.subtract(10, 'month'), now.subtract(1, 'month'));
    const endsAt = rng.date(dayjs(startsAt).add(2, 'month'), dayjs(startsAt).add(8, 'month'));
    db.campaigns.push({
      id: id('cmp', i),
      companyId: company.id,
      name: `${rng.pick(CAMPAIGN_THEMES)} ${dayjs(startsAt).year()}`,
      description: 'A focused CSR campaign run with verified NGO partners, tracked end-to-end on Sahayog.',
      goalAmount: rng.int(10, 150) * 100000,
      raised: 0, // computed from donations below
      ngoIds: rng.sample(db.ngos, rng.int(1, 3)).map((n) => n.id),
      startsAt,
      endsAt,
      status: dayjs(endsAt).isBefore(now) ? 'completed' : rng.weighted({ active: 80, paused: 12, draft: 8 }),
      createdAt: startsAt,
    });
  }

  for (let i = 1; i <= 80; i += 1) {
    const company = i <= 15 ? db.companies[0] : db.companies[rng.int(1, db.companies.length - 1)];
    const viaCampaign = rng.bool(0.45);
    const campaigns = db.campaigns.filter((c) => c.companyId === company.id);
    const campaign = viaCampaign && campaigns.length ? rng.pick(campaigns) : null;
    const ngoId = campaign ? rng.pick(campaign.ngoIds) : db.ngos[rng.int(0, db.ngos.length - 1)].id;
    const status = rng.weighted({ completed: 88, processing: 8, failed: 4 });
    const amount = rng.int(25, 5000) * 1000;

    db.donations.push({
      id: id('don', i),
      companyId: company.id,
      ngoId,
      campaignId: campaign?.id ?? null,
      amount,
      status,
      receiptNo: `RCPT-${now.year()}-${pad(i)}`,
      date: rng.date(now.subtract(12, 'month'), now),
      note: campaign ? `Contribution to ${campaign.name}` : 'Direct program funding',
    });

    if (status === 'completed') {
      const target = db.companies.find((c) => c.id === company.id);
      target.csrSpent += amount;
      if (campaign) campaign.raised += amount;
    }
  }

  /* ------------------------------------ Reports ------------------------------------ */

  const demoCompany = db.companies[0];
  const quarters = ['Q1 FY26', 'Q2 FY26', 'Q3 FY26', 'Q4 FY26'];
  quarters.forEach((period, index) => {
    db.reports.push({
      id: id('rpt', index + 1),
      ownerId: demoCompany.userId,
      ownerRole: 'corporate',
      type: 'csr-quarterly',
      title: `CSR Compliance Report — ${period}`,
      period,
      status: index < 3 ? 'ready' : 'draft',
      generatedAt: iso(now.subtract((4 - index) * 10, 'week')),
      summary: {
        totalSpend: Math.round(demoCompany.csrSpent / (4 - index * 0.5)),
        employeesParticipated: rng.int(40, 160),
        volunteerHours: rng.int(300, 1400),
        ngoPartners: rng.int(3, 9),
        campaigns: rng.int(1, 4),
      },
    });
  });
  ['H1 Impact Summary', 'Annual Impact Report'].forEach((title, index) => {
    db.reports.push({
      id: id('rpt', 5 + index),
      ownerId: demoNgo.userId,
      ownerRole: 'ngo',
      type: 'impact',
      title: `${title} — ${demoNgo.name}`,
      period: index === 0 ? 'H1 FY26' : 'FY25',
      status: 'ready',
      generatedAt: iso(now.subtract(index === 0 ? 3 : 30, 'week')),
      summary: {
        eventsHosted: rng.int(6, 14),
        volunteersEngaged: rng.int(60, 220),
        volunteerHours: rng.int(400, 1600),
        beneficiaries: rng.int(800, 4000),
        avgRating: demoNgo.rating,
      },
    });
  });

  /* ------------------------------- Conversations + messages ------------------------ */

  let conversationCount = 0;
  let messageCount = 0;

  function addConversation(userA, userB, messageTotal) {
    conversationCount += 1;
    const conversation = {
      id: id('cnv', conversationCount),
      participantIds: [userA.id, userB.id],
      lastMessageAt: null,
    };
    db.conversations.push(conversation);

    let at = dayjs(rng.date(now.subtract(6, 'week'), now.subtract(1, 'day')));
    for (let i = 0; i < messageTotal; i += 1) {
      messageCount += 1;
      const sender = i % 2 === 0 ? userA : userB;
      at = at.add(rng.int(3, 300), 'minute');
      const sentAt = iso(at);
      db.messages.push({
        id: id('msg', messageCount),
        conversationId: conversation.id,
        senderId: sender.id,
        body: MESSAGE_SNIPPETS[(messageCount + i) % MESSAGE_SNIPPETS.length],
        sentAt,
        readAt: rng.bool(0.8) ? sentAt : null,
      });
      conversation.lastMessageAt = sentAt;
    }
  }

  const demoVolunteerUser = db.users[0];
  const demoNgoUser = db.users.find((u) => u.email === 'ngo@sahayog.com');
  const ngoUsers = db.users.filter((u) => u.role === 'ngo');
  const volunteerUsers = db.users.filter((u) => u.role === 'volunteer');

  addConversation(demoVolunteerUser, demoNgoUser, rng.int(6, 10));
  for (let i = 0; i < 4; i += 1) {
    addConversation(demoVolunteerUser, ngoUsers[rng.int(1, ngoUsers.length - 1)], rng.int(4, 9));
  }
  for (let i = 0; i < 5; i += 1) {
    addConversation(volunteerUsers[rng.int(1, volunteerUsers.length - 1)], demoNgoUser, rng.int(4, 9));
  }
  while (conversationCount < 30) {
    addConversation(
      volunteerUsers[rng.int(1, volunteerUsers.length - 1)],
      ngoUsers[rng.int(1, ngoUsers.length - 1)],
      rng.int(3, 8)
    );
  }

  /* ---------------------------------- Notifications -------------------------------- */

  let notificationCount = 0;
  function addNotification(userId, type, title, body, entityRef, at) {
    notificationCount += 1;
    const createdAt = at ?? rng.date(now.subtract(4, 'week'), now);
    db.notifications.push({
      id: id('ntf', notificationCount),
      userId,
      type,
      title,
      body,
      entityRef: entityRef ?? null,
      readAt: rng.bool(0.55) ? createdAt : null,
      createdAt,
    });
  }

  // Volunteer notifications derive from their real applications/certificates.
  db.applications
    .filter((a) => a.volunteerId === demoVolunteer.id)
    .forEach((application) => {
      const event = db.events.find((e) => e.id === application.eventId);
      if (['accepted', 'completed'].includes(application.status)) {
        addNotification(
          demoVolunteerUser.id, 'application',
          'Application accepted',
          `You're confirmed for “${event.title}”. Check the event page for reporting details.`,
          { type: 'event', id: event.id },
          application.decidedAt
        );
      }
    });
  db.certificates
    .filter((c) => c.volunteerId === demoVolunteer.id)
    .forEach((certificate) => {
      const event = db.events.find((e) => e.id === certificate.eventId);
      addNotification(
        demoVolunteerUser.id, 'certificate',
        'Certificate issued',
        `Your certificate for “${event.title}” (${certificate.hours} hrs) is ready to download.`,
        { type: 'certificate', id: certificate.id },
        certificate.issuedAt
      );
    });

  // NGO notifications: new applicants + donations + reviews.
  db.applications
    .filter((a) => {
      const event = db.events.find((e) => e.id === a.eventId);
      return event.ngoId === demoNgo.id;
    })
    .slice(0, 18)
    .forEach((application) => {
      const event = db.events.find((e) => e.id === application.eventId);
      const volunteer = db.volunteers.find((v) => v.id === application.volunteerId);
      addNotification(
        demoNgoUser.id, 'applicant',
        'New application received',
        `${volunteer.name} applied to “${event.title}”.`,
        { type: 'event', id: event.id },
        application.appliedAt
      );
    });
  db.donations
    .filter((d) => d.ngoId === demoNgo.id && d.status === 'completed')
    .forEach((donation) => {
      const company = db.companies.find((c) => c.id === donation.companyId);
      addNotification(
        demoNgoUser.id, 'donation',
        'Donation received',
        `${company.name} contributed to your programs.`,
        { type: 'donation', id: donation.id },
        donation.date
      );
    });

  // Corporate notifications.
  const demoCompanyUser = db.users.find((u) => u.email === 'corporate@sahayog.com');
  db.campaigns
    .filter((c) => c.companyId === demoCompany.id)
    .forEach((campaign) => {
      addNotification(
        demoCompanyUser.id, 'campaign',
        campaign.status === 'completed' ? 'Campaign completed' : 'Campaign update',
        `“${campaign.name}” has raised ${Math.round((campaign.raised / campaign.goalAmount) * 100)}% of its goal.`,
        { type: 'campaign', id: campaign.id }
      );
    });
  addNotification(
    demoCompanyUser.id, 'report',
    'Quarterly report ready',
    'Your CSR compliance report for the last quarter is ready to download.',
    { type: 'report', id: 'rpt_0003' }
  );

  // Admin notifications + generic platform ones for other users.
  addNotification(adminUser.id, 'moderation', 'New flags awaiting review', '4 new reports were flagged by the community this week.', null);
  addNotification(adminUser.id, 'verification', 'NGO verifications pending', `${db.ngos.filter((n) => n.verification.status === 'pending').length} NGOs are waiting for document review.`, null);
  for (let i = 0; i < 40; i += 1) {
    const user = rng.pick(db.users);
    addNotification(
      user.id, 'system',
      'Weekly impact digest',
      'Your community created 2,400+ volunteer hours this week on Sahayog.',
      null
    );
  }

  /* ------------------------------------- Flags ------------------------------------- */

  for (let i = 1; i <= 25; i += 1) {
    const targetType = rng.weighted({ event: 45, review: 35, ngo: 20 });
    const target =
      targetType === 'event'
        ? rng.pick(db.events)
        : targetType === 'review'
          ? rng.pick(db.reviews)
          : rng.pick(db.ngos);
    const status = rng.weighted({ open: 35, reviewing: 20, resolved: 30, dismissed: 15 });
    if (targetType === 'event' && status !== 'dismissed') target.isFlagged = true;
    if (targetType === 'review') target.isFlagged = true;

    db.flags.push({
      id: id('flg', i),
      reporterId: rng.pick(volunteerUsers).id,
      entityRef: { type: targetType, id: target.id },
      reason: rng.pick(FLAG_REASONS),
      details: 'Reported via the platform reporting tool.',
      status,
      resolvedBy: ['resolved', 'dismissed'].includes(status) ? adminUser.id : null,
      createdAt: rng.date(now.subtract(8, 'week'), now),
    });
  }

  /* ---------------------------------- Activity logs -------------------------------- */

  const LOG_ACTIONS = [
    ['user.login', 'signed in'],
    ['event.created', 'created an event'],
    ['event.published', 'published an event'],
    ['application.accepted', 'accepted an application'],
    ['application.rejected', 'rejected an application'],
    ['certificate.issued', 'issued a certificate'],
    ['ngo.verified', 'verified an NGO'],
    ['donation.recorded', 'recorded a donation'],
    ['campaign.created', 'created a campaign'],
    ['review.posted', 'posted a review'],
    ['flag.resolved', 'resolved a flag'],
    ['user.suspended', 'suspended a user account'],
  ];
  for (let i = 1; i <= 300; i += 1) {
    const [action, label] = rng.pick(LOG_ACTIONS);
    const actor = rng.pick(db.users);
    db.activityLogs.push({
      id: id('log', i),
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      label,
      at: rng.date(now.subtract(12, 'week'), now),
    });
  }
  db.activityLogs.sort((a, b) => (a.at < b.at ? 1 : -1));

  /* ------------------------------- Platform analytics ------------------------------ */

  const months = [];
  for (let i = 11; i >= 0; i -= 1) {
    const month = now.subtract(i, 'month');
    const monthKey = month.format('YYYY-MM');
    const eventsInMonth = db.events.filter((e) => e.startsAt.startsWith(monthKey)).length;
    const applicationsInMonth = db.applications.filter((a) => a.appliedAt.startsWith(monthKey)).length;
    const hoursInMonth = db.attendance
      .filter((a) => a.checkIn?.startsWith(monthKey))
      .reduce((sum, a) => sum + a.hours, 0);
    const donationsInMonth = db.donations
      .filter((d) => d.status === 'completed' && d.date.startsWith(monthKey))
      .reduce((sum, d) => sum + d.amount, 0);
    months.push({
      month: month.format('MMM YY'),
      volunteers: 40 + Math.round((12 - i) * 5.2) + rng.int(-3, 4),
      events: eventsInMonth,
      applications: applicationsInMonth,
      hours: hoursInMonth,
      donations: donationsInMonth,
    });
  }
  db.analytics = { platformMonthly: months, generatedAt: iso(now) };

  return db;
}
