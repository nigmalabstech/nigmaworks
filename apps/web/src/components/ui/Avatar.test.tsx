import { initials } from './Avatar';

describe('initials', () => {
  it.each([
    ['Akinkuotu Bright Toluwase', 'AB'],
    ['Obiyan Testimony Osamuladiame', 'OT'],
    ['  single  ', 'S'],
  ])('%s → %s', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});
