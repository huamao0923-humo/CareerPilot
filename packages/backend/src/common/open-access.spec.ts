import { openAccessUntil } from './open-access';

describe('免費開放的最後一天', () => {
  const original = process.env.OPEN_ACCESS_UNTIL;
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2027-06-30T12:00:00+08:00') });
  });
  afterEach(() => {
    jest.useRealTimers();
    if (original === undefined) delete process.env.OPEN_ACCESS_UNTIL;
    else process.env.OPEN_ACCESS_UNTIL = original;
  });

  it.each(['2027', '2027-12', '2027-2-3', '2027-02-31', '20271231', '明年'])(
    '「%s」不是完整日期，直接拋錯',
    (day) => {
      process.env.OPEN_ACCESS_UNTIL = day;
      expect(() => openAccessUntil()).toThrow('YYYY-MM-DD');
    },
  );

  it('當天仍開放到台灣時間結束，隔天起為 null', () => {
    process.env.OPEN_ACCESS_UNTIL = '2027-06-30';
    expect(openAccessUntil()?.toISOString()).toBe('2027-06-30T15:59:59.000Z');
    jest.setSystemTime(new Date('2027-07-01T00:00:00+08:00'));
    expect(openAccessUntil()).toBeNull();
  });

  it('沒有設定時為 null', () => {
    process.env.OPEN_ACCESS_UNTIL = ' ';
    expect(openAccessUntil()).toBeNull();
  });
});
