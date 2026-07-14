import { db } from '../db';

/** Join helpers — denormalize names/refs the way a real API would. */

export function enrichEvent(event) {
  const ngo = db.byId('ngos', event.ngoId);
  return {
    ...event,
    ngoName: ngo?.name ?? 'Unknown NGO',
    ngoVerified: ngo?.verification.status === 'verified',
    ngoRating: ngo?.rating ?? 0,
  };
}

export function enrichApplication(application) {
  const event = db.byId('events', application.eventId);
  const volunteer = db.byId('volunteers', application.volunteerId);
  return {
    ...application,
    event: event ? enrichEvent(event) : null,
    volunteerName: volunteer?.name ?? 'Unknown volunteer',
    volunteerCity: volunteer?.city ?? '',
    volunteerSkills: volunteer?.skills ?? [],
    volunteerHours: volunteer?.totalHours ?? 0,
  };
}

export function enrichCertificate(certificate) {
  const event = db.byId('events', certificate.eventId);
  const ngo = db.byId('ngos', certificate.ngoId);
  const volunteer = db.byId('volunteers', certificate.volunteerId);
  return {
    ...certificate,
    eventTitle: event?.title ?? 'Event',
    eventDate: event?.startsAt ?? null,
    ngoName: ngo?.name ?? 'NGO',
    volunteerName: volunteer?.name ?? 'Volunteer',
  };
}

export function enrichAttendance(row) {
  const event = db.byId('events', row.eventId);
  const volunteer = db.byId('volunteers', row.volunteerId);
  return {
    ...row,
    eventTitle: event?.title ?? 'Event',
    eventDate: event?.startsAt ?? null,
    ngoId: event?.ngoId ?? null,
    volunteerName: volunteer?.name ?? 'Volunteer',
  };
}

export function enrichReview(review) {
  const ngo = db.byId('ngos', review.ngoId);
  const volunteer = db.byId('volunteers', review.volunteerId);
  const event = db.byId('events', review.eventId);
  return {
    ...review,
    ngoName: ngo?.name ?? 'NGO',
    volunteerName: volunteer?.name ?? 'Volunteer',
    eventTitle: event?.title ?? null,
  };
}

export function enrichDonation(donation) {
  const company = db.byId('companies', donation.companyId);
  const ngo = db.byId('ngos', donation.ngoId);
  const campaign = donation.campaignId ? db.byId('campaigns', donation.campaignId) : null;
  return {
    ...donation,
    companyName: company?.name ?? 'Company',
    ngoName: ngo?.name ?? 'NGO',
    campaignName: campaign?.name ?? null,
  };
}
