import { db } from '../db';
import { fakeApi, ApiError } from '../fakeApi';
import { makeId } from '@/lib/id';
import { enrichAttendance } from './enrich';
import { logActivity } from './activityLogs';

function markOne({ eventId, volunteerId, status, hours, markedBy }) {
  const event = db.byId('events', eventId);
  if (!event) throw new ApiError('Event not found', 404);
  const application = db
    .all('applications')
    .find((a) => a.eventId === eventId && a.volunteerId === volunteerId);

  const finalHours = status === 'absent' ? 0 : (hours ?? event.hoursAwarded);
  const existing = db
    .all('attendance')
    .find((a) => a.eventId === eventId && a.volunteerId === volunteerId);

  let row;
  if (existing) {
    const delta = finalHours - existing.hours;
    row = db.update('attendance', existing.id, {
      status,
      hours: finalHours,
      checkIn: status === 'absent' ? null : event.startsAt,
      checkOut: status === 'absent' ? null : event.endsAt,
      markedBy,
    });
    db.update('volunteers', volunteerId, (v) => ({ totalHours: Math.max(0, v.totalHours + delta) }));
  } else {
    row = db.insert('attendance', {
      id: makeId('att'),
      eventId,
      volunteerId,
      applicationId: application?.id ?? null,
      status,
      hours: finalHours,
      checkIn: status === 'absent' ? null : event.startsAt,
      checkOut: status === 'absent' ? null : event.endsAt,
      markedBy,
    });
    if (status !== 'absent') {
      db.update('volunteers', volunteerId, (v) => ({
        totalHours: v.totalHours + finalHours,
        eventsCompleted: v.eventsCompleted + 1,
      }));
    }
  }
  if (application && status !== 'absent') {
    db.update('applications', application.id, { status: 'completed' });
  }
  return enrichAttendance(row);
}

export const attendanceApi = {
  list: fakeApi((params = {}) => {
    let rows = db.all('attendance');
    if (params.eventId) rows = rows.filter((a) => a.eventId === params.eventId);
    if (params.volunteerId) rows = rows.filter((a) => a.volunteerId === params.volunteerId);
    if (params.ngoId) {
      const eventIds = new Set(db.where('events', (e) => e.ngoId === params.ngoId).map((e) => e.id));
      rows = rows.filter((a) => eventIds.has(a.eventId));
    }
    return rows
      .map(enrichAttendance)
      .sort((a, b) => ((a.eventDate ?? '') < (b.eventDate ?? '') ? 1 : -1));
  }),

  mark: fakeApi((entry) => {
    const result = markOne(entry);
    logActivity(entry.markedBy, 'attendance.marked', `marked ${result.volunteerName} as ${entry.status}`);
    return result;
  }),

  bulkMark: fakeApi(({ eventId, entries, markedBy }) =>
    entries.map(({ volunteerId, status, hours }) => markOne({ eventId, volunteerId, status, hours, markedBy }))
  ),
};
