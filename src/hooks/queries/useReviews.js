import { useQuery } from '@tanstack/react-query';
import { reviewsApi } from '@/services/api/reviews';
import { useApiMutation, useUndoableRemove } from './utils';

export const useReviewsList = (params = {}) =>
  useQuery({ queryKey: ['reviews', 'list', params], queryFn: () => reviewsApi.list(params) });

export const useCreateReview = () =>
  useApiMutation((data) => reviewsApi.create(data), {
    invalidate: ['reviews', 'ngos'],
    successMessage: 'Review posted — thank you!',
  });

export const useSetReviewFlagged = () =>
  useApiMutation(({ id, isFlagged }) => reviewsApi.setFlagged(id, isFlagged), {
    invalidate: ['reviews'],
    successMessage: (review) => (review.isFlagged ? 'Review flagged for moderation' : 'Flag cleared'),
  });

export const useRemoveReview = () =>
  useUndoableRemove({
    rootKey: 'reviews',
    removeFn: (id) => reviewsApi.remove(id),
    message: 'Review removed',
    invalidate: ['ngos'],
  });
