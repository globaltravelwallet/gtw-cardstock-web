import { formatDate, formatDateTime, num, STATUS_LABEL } from '../format';

describe('format', () => {
  it('shows Accra time with GMT', () => {
    expect(formatDateTime('2026-12-21T14:05:00Z')).toBe('21 Dec 2026, 14:05 GMT');
    expect(formatDateTime(null)).toBe('—');
  });
  it('shows a report date without shifting the day', () => {
    expect(formatDate('2026-12-21')).toBe('21 Dec 2026');
  });
  it('formats counts', () => {
    expect(num(1234)).toBe('1,234');
  });
  it('labels statuses', () => {
    expect(STATUS_LABEL.IN_COUNTRY).toBe('In country');
  });
});
