import { BASE_URL } from '../config';

export const getBrowserTimeZone = () => {
  try {
    return window.Intl?.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

const requestDoctorStats = async (endpoint, params = {}) => {
  const searchParams = new URLSearchParams({
    timezone: getBrowserTimeZone(),
  });

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const response = await fetch(`${BASE_URL}/doctors/stats/${endpoint}?${searchParams.toString()}`, {
    method: 'GET',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || 'Failed to load doctor dashboard statistics');
  }

  return payload.data;
};

export const fetchDoctorOverview = ({ scope = 'mine' } = {}) =>
  requestDoctorStats('overview', { scope });

export const fetchDoctorDailyTrends = ({ scope = 'mine', weekStart } = {}) =>
  requestDoctorStats('daily', { scope, weekStart });

export const fetchDoctorWeeklyTrends = ({ scope = 'mine', endDate, weeks = 12 } = {}) =>
  requestDoctorStats('weekly', { scope, endDate, weeks });

export const fetchDoctorMonthlyTrends = ({ scope = 'mine', year } = {}) =>
  requestDoctorStats('monthly', { scope, year });

export const fetchDoctorVisitTypes = ({ scope = 'mine', period = 'month' } = {}) =>
  requestDoctorStats('visit-types', { scope, period });
