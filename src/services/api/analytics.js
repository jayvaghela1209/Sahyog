import { db } from '../db';
import { fakeApi } from '../fakeApi';
import { dayjs } from '@/lib/date';

function lastMonths(count) {
  const months = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const month = dayjs().subtract(i, 'month');
    months.push({ key: month.format('YYYY-MM'), label: month.format('MMM') });
  }
  return months;
}

export const analyticsApi = {
  /** Admin: platform-wide KPIs and 12-month trends. */
  platform: fakeApi(() => {
    const monthly = db.value('analytics')?.platformMonthly ?? [];
    const causeCounts = {};
    db.all('events').forEach((event) => {
      causeCounts[event.cause] = (causeCounts[event.cause] ?? 0) + 1;
    });
    const cityCounts = {};
    db.all('volunteers').forEach((volunteer) => {
      cityCounts[volunteer.city] = (cityCounts[volunteer.city] ?? 0) + 1;
    });
    return {
      totals: {
        volunteers: db.all('volunteers').length,
        ngos: db.all('ngos').length,
        companies: db.all('companies').length,
        events: db.all('events').length,
        applications: db.all('applications').length,
        certificates: db.all('certificates').length,
        hours: db.all('attendance').reduce((sum, a) => sum + a.hours, 0),
        donations: db.all('donations').filter((d) => d.status === 'completed').reduce((sum, d) => sum + d.amount, 0),
        openFlags: db.all('flags').filter((f) => ['open', 'reviewing'].includes(f.status)).length,
        pendingVerifications: db.all('ngos').filter((n) => n.verification.status === 'pending').length,
      },
      monthly,
      topCauses: Object.entries(causeCounts).sort((a, b) => b[1] - a[1]).slice(0, 6)
        .map(([name, value]) => ({ name, value })),
      topCities: Object.entries(cityCounts).sort((a, b) => b[1] - a[1]).slice(0, 6)
        .map(([name, value]) => ({ name, value })),
    };
  }, { latency: [350, 800] }),

  volunteer: fakeApi((volunteerId) => {
    const attendance = db.where('attendance', (a) => a.volunteerId === volunteerId);
    const months = lastMonths(8).map(({ key, label }) => ({
      month: label,
      hours: attendance.filter((a) => a.checkIn?.startsWith(key)).reduce((sum, a) => sum + a.hours, 0),
      events: attendance.filter((a) => a.checkIn?.startsWith(key) && a.status !== 'absent').length,
    }));
    const categories = {};
    attendance.forEach((row) => {
      const event = db.byId('events', row.eventId);
      if (event && row.hours > 0) categories[event.category] = (categories[event.category] ?? 0) + row.hours;
    });
    return {
      monthly: months,
      byCategory: Object.entries(categories).map(([name, value]) => ({ name, value })),
      attendanceRate: attendance.length
        ? Math.round((attendance.filter((a) => a.status !== 'absent').length / attendance.length) * 100)
        : 100,
    };
  }, { latency: [300, 700] }),

  ngo: fakeApi((ngoId) => {
    const events = db.where('events', (e) => e.ngoId === ngoId);
    const eventIds = new Set(events.map((e) => e.id));
    const applications = db.where('applications', (a) => eventIds.has(a.eventId));
    const attendance = db.where('attendance', (a) => eventIds.has(a.eventId));
    const months = lastMonths(8).map(({ key, label }) => ({
      month: label,
      applications: applications.filter((a) => a.appliedAt.startsWith(key)).length,
      hours: attendance.filter((a) => a.checkIn?.startsWith(key)).reduce((sum, a) => sum + a.hours, 0),
    }));
    const byCategory = {};
    events.forEach((event) => {
      byCategory[event.category] = (byCategory[event.category] ?? 0) + 1;
    });
    const completed = events.filter((e) => e.status === 'completed');
    return {
      monthly: months,
      byCategory: Object.entries(byCategory).map(([name, value]) => ({ name, value })),
      fillRate: completed.length
        ? Math.round(
            (completed.reduce((sum, e) => sum + Math.min(1, e.acceptedCount / Math.max(1, e.capacity)), 0) /
              completed.length) * 100
          )
        : 0,
      acceptanceRate: applications.length
        ? Math.round(
            (applications.filter((a) => ['accepted', 'completed'].includes(a.status)).length / applications.length) * 100
          )
        : 0,
    };
  }, { latency: [300, 700] }),

  company: fakeApi((companyId) => {
    const donations = db.where('donations', (d) => d.companyId === companyId && d.status === 'completed');
    const employees = db.where('volunteers', (v) => v.companyId === companyId);
    const months = lastMonths(12).map(({ key, label }) => ({
      month: label,
      spend: donations.filter((d) => d.date.startsWith(key)).reduce((sum, d) => sum + d.amount, 0),
    }));
    const byNgo = {};
    donations.forEach((donation) => {
      const name = db.byId('ngos', donation.ngoId)?.name ?? 'Other';
      byNgo[name] = (byNgo[name] ?? 0) + donation.amount;
    });
    const byCause = {};
    employees.forEach((volunteer) => {
      db.where('attendance', (a) => a.volunteerId === volunteer.id && a.hours > 0).forEach((row) => {
        const event = db.byId('events', row.eventId);
        if (event) byCause[event.cause] = (byCause[event.cause] ?? 0) + row.hours;
      });
    });
    return {
      monthlySpend: months,
      byNgo: Object.entries(byNgo).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, value]) => ({ name, value })),
      hoursByCause: Object.entries(byCause).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, value]) => ({ name, value })),
    };
  }, { latency: [300, 700] }),
};
