const showTimeAgo = require('..');

const localDate = (year, month, day, hours = 12, minutes = 0) =>
    new Date(year, month - 1, day, hours, minutes);
const reference = localDate(2025, 7, 1);
const dayMs = 86_400_000;
const elapsed = (ms) => new Date(reference.getTime() - ms);

beforeEach(() => {
    jest.useFakeTimers({ doNotFake: ['performance'] }).setSystemTime(reference);
    jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
});

test.each([
    [0, 'now'], [1_999, 'now'], [2_000, '2 seconds ago'],
    [5_000, '5 seconds ago'], [59_999, '59 seconds ago'],
    [60_000, 'about a minute ago'], [89_999, 'about a minute ago'],
    [90_000, 'about a minute ago'], [119_999, 'about a minute ago'],
    [120_000, '2 minutes ago'], [3_599_999, '59 minutes ago'],
    [3_600_000, '1 hour ago'], [7_199_999, '1 hour ago'],
    [7_200_000, '2 hours ago'], [dayMs - 1, '23 hours ago'],
    [dayMs, 'Yesterday at 12:00 PM'], [2 * dayMs, '2 days ago'],
    [6 * dayMs, '6 days ago'], [7 * dayMs, '7 days ago'],
    [13 * dayMs, '13 days ago'], [14 * dayMs, '14 days ago'],
    [21 * dayMs, '21 days ago'], [28 * dayMs, '28 days ago'],
    [29 * dayMs, '29 days ago'], [30 * dayMs - 1, '29 days ago'],
    [30 * dayMs, '1 month ago'], [45 * dayMs, '1 month ago'],
    [46 * dayMs, '2 months ago'], [364 * dayMs, '11 months ago'],
])('%i ms before the fixed clock → %s', (ms, label) => {
    expect(showTimeAgo(elapsed(ms))).toBe(label);
});

test.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])(
    '%i month label',
    (months) => {
        const days = Math.round(months * 30.44);
        expect(showTimeAgo(elapsed(days * dayMs))).toBe(
            months === 1 ? '1 month ago' : `${months} months ago`
        );
    }
);

test.each([1, 2, 3, 5, 8, 20, 55])('%i complete calendar years', (years) => {
    expect(showTimeAgo(localDate(2025 - years, 7, 1))).toBe(
        years === 1 ? '1 year ago' : `${years} years ago`
    );
});

test('one millisecond before the first anniversary is still months', () => {
    const anniversary = localDate(2025, 7, 1);
    jest.setSystemTime(new Date(anniversary.getTime() - 1));
    expect(showTimeAgo(localDate(2024, 7, 1))).toBe('11 months ago');
});

test('one millisecond before the second anniversary is still one year', () => {
    jest.setSystemTime(new Date(reference.getTime() - 1));
    expect(showTimeAgo(localDate(2023, 7, 1))).toBe('1 year ago');
});

test('first anniversary spanning a leap day', () => {
    jest.setSystemTime(localDate(2024, 3, 1));
    expect(showTimeAgo(localDate(2023, 3, 1))).toBe('1 year ago');
});

test('a Feb 29 anniversary lands on Feb 28 in a non-leap year', () => {
    const anniversary = localDate(2025, 2, 28);
    const leapDay = localDate(2024, 2, 29);
    jest.setSystemTime(new Date(anniversary.getTime() - 1));
    expect(showTimeAgo(leapDay)).toBe('11 months ago');
    jest.setSystemTime(anniversary);
    expect(showTimeAgo(leapDay)).toBe('1 year ago');
    jest.setSystemTime(localDate(2028, 2, 29));
    expect(showTimeAgo(leapDay)).toBe('4 years ago');
});

test('ISO offsets, Date, and Unix milliseconds agree', () => {
    jest.setSystemTime(new Date('2025-07-01T16:00:00Z'));
    const iso = '2025-07-01T10:58:00-05:00';
    expect(showTimeAgo(iso)).toBe('2 minutes ago');
    expect(showTimeAgo(new Date(iso))).toBe('2 minutes ago');
    expect(showTimeAgo(Date.parse(iso))).toBe('2 minutes ago');
    expect(showTimeAgo(0)).toBe('55 years ago');
});

test('handles the Dec 31 to Jan 1 rollover', () => {
    jest.setSystemTime(localDate(2026, 1, 1, 13));
    expect(showTimeAgo(localDate(2025, 12, 31, 12))).toBe('Yesterday at 12:00 PM');
});

test('handles local calendar yesterday near the spring clock change', () => {
    jest.setSystemTime(localDate(2025, 3, 10, 0, 15));
    expect(showTimeAgo(localDate(2025, 3, 9, 0))).toBe(
        reference.getTimezoneOffset() < localDate(2025, 3, 9, 0).getTimezoneOffset()
            ? '23 hours ago' : 'Yesterday at 12:00 AM'
    );
});

test('handles local calendar yesterday near the fall clock change', () => {
    jest.setSystemTime(localDate(2025, 11, 2, 23, 30));
    expect(showTimeAgo(localDate(2025, 11, 1, 23, 15))).toBe('Yesterday at 11:15 PM');
});

test.each([undefined, null, '', 'invalid-date', [], {}, new Date(NaN), NaN, Infinity, 9e15])(
    'invalid input %p throws',
    (value) => expect(() => showTimeAgo(value)).toThrow('Invalid date parameter')
);

test.each([
    () => new Date(reference.getTime() + 1),
    () => reference.getTime() + 1,
    () => new Date(reference.getTime() + 1).toISOString(),
])('future input throws', (makeValue) => {
    expect(() => showTimeAgo(makeValue())).toThrow('future');
});
