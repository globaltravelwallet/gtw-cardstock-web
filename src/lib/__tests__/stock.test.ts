import { awaitingHq, containsCardNumber, selectedAlertIds } from '../stock';

describe('order and receipt safeguards', () => {
  it('keeps all selected alerts for retained destinations only', () => {
    const byLocation = { 1: [10, 11], 2: [20] };
    expect(selectedAlertIds(['1', '3'], byLocation)).toEqual([10, 11]);
    expect(selectedAlertIds(['2'], byLocation)).toEqual([20]);
    expect(selectedAlertIds(['3'], byLocation)).toEqual([]);
  });

  it('allows early confirmation only after an ops exception', () => {
    expect(awaitingHq({ status: 'IN_TRANSIT', earlyReceiptApproved: false })).toBe(true);
    expect(awaitingHq({ status: 'IN_TRANSIT', earlyReceiptApproved: true })).toBe(false);
    expect(awaitingHq({ status: 'IN_COUNTRY', earlyReceiptApproved: false })).toBe(false);
  });

  it('keeps formatted and plain card numbers out of uploads', () => {
    expect(containsCardNumber('SN-1000\n4111-1111-1111-1111')).toBe(true);
    expect(containsCardNumber('4111111111111111')).toBe(true);
    expect(containsCardNumber('SN-1000\nSN-1001')).toBe(false);
  });
});
