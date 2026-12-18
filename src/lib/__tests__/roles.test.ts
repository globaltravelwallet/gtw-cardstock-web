import { homeFor, NAV } from '../roles';

describe('roles', () => {
  it('sends each role to its home page', () => {
    expect(homeFor('LOCATION_STAFF')).toBe('/home');
    expect(homeFor('HQ_CARDS')).toBe('/hq/shipments');
    expect(homeFor('GTW_OPS')).toBe('/ops');
  });
  it('never shows ops pages to location staff or HQ', () => {
    expect(NAV.LOCATION_STAFF.some(i => i.to.startsWith('/ops'))).toBe(false);
    expect(NAV.HQ_CARDS.some(i => i.to.startsWith('/ops'))).toBe(false);
  });
});
