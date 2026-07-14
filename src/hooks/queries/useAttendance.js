import { useQuery } from '@tanstack/react-query';
import { attendanceApi } from '@/services/api/attendance';
import { useApiMutation } from './utils';

const INVALIDATE = ['attendance', 'applications', 'volunteers', 'events'];

export const useAttendanceList = (params = {}) =>
  useQuery({ queryKey: ['attendance', 'list', params], queryFn: () => attendanceApi.list(params) });

export const useMarkAttendance = () =>
  useApiMutation((entry) => attendanceApi.mark(entry), {
    invalidate: INVALIDATE,
    successMessage: (row) => `${row.volunteerName} marked ${row.status}`,
  });

export const useBulkMarkAttendance = () =>
  useApiMutation((payload) => attendanceApi.bulkMark(payload), {
    invalidate: INVALIDATE,
    successMessage: (rows) => `Attendance saved for ${rows.length} volunteer${rows.length > 1 ? 's' : ''}`,
  });
