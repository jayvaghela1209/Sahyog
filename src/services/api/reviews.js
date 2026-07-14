import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { makeId } from '@/lib/id';
import { enrichReview } from './enrich';

function recomputeNgoRating(ngoId) {
  const list = db.where('reviews', (r) => r.ngoId === ngoId);
  db.update('ngos', ngoId, {
    reviewCount: list.length,
    rating: list.length ? Math.round((list.reduce((sum, r) => sum + r.rating, 0) / list.length) * 10) / 10 : 0,
  });
}

export const reviewsApi = {
  list: fakeApi((params = {}) => {
    const rows = db.all('reviews').map(enrichReview);
    return applyQuery(rows, {
      ...params,
      searchFields: ['volunteerName', 'ngoName', 'text'],
      filters: { ngoId: params.ngoId, volunteerId: params.volunteerId, rating: params.rating },
      sort: params.sort ?? { field: 'createdAt', dir: 'desc' },
    });
  }),

  create: fakeApi((data) => {
    const review = db.insert('reviews', {
      id: makeId('rev'),
      isFlagged: false,
      createdAt: new Date().toISOString(),
      ...data,
    });
    recomputeNgoRating(review.ngoId);
    return enrichReview(review);
  }),

  remove: fakeApi((reviewId) => {
    const review = db.byId('reviews', reviewId);
    if (!review) throw new ApiError('Review not found', 404);
    db.remove('reviews', reviewId);
    recomputeNgoRating(review.ngoId);
    return { ok: true };
  }),

  setFlagged: fakeApi((reviewId, isFlagged) => {
    const review = db.update('reviews', reviewId, { isFlagged });
    if (!review) throw new ApiError('Review not found', 404);
    return enrichReview(review);
  }),
};
