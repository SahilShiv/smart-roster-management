import { Brand, BrandProcessRequirement, OperatingCalendarType, PublicHoliday } from '@/types/roster';

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function formatDateStr(year: number, month: number, day: number): string {
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function getDayOfWeek(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
}

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function getDayName(dateStr: string): string {
  return DAY_NAMES[getDayOfWeek(dateStr)];
}

export function isPublicHoliday(dateStr: string, holidays: PublicHoliday[]): PublicHoliday | undefined {
  return holidays.find((h) => h.date === dateStr);
}

/**
 * Distinguishes Brand/Process Operating Calendar vs Employee Schedule:
 * Determines if a brand/process must operate on a specific calendar date.
 */
export function isBrandOperatingOnDate(
  dateStr: string,
  brand: Brand,
  req: BrandProcessRequirement,
  holidays: PublicHoliday[]
): { isOperating: boolean; reason: string } {
  const calendarType: OperatingCalendarType = req.overrideCalendarType || brand.operatingCalendarType;
  const dayOfWeek = getDayOfWeek(dateStr);
  const holiday = isPublicHoliday(dateStr, holidays);

  switch (calendarType) {
    case '365_DAYS':
      return { isOperating: true, reason: 'Operates 365 days a year (including Sundays & public holidays)' };

    case 'NO_PUBLIC_HOLIDAYS':
      if (holiday) {
        return { isOperating: false, reason: `Closed for Public Holiday: ${holiday.name}` };
      }
      return { isOperating: true, reason: 'Operates daily including Sundays (closed on public holidays)' };

    case 'NO_SUNDAYS_AND_HOLIDAYS':
      if (dayOfWeek === 0) {
        return { isOperating: false, reason: 'Closed on Sundays' };
      }
      if (holiday) {
        return { isOperating: false, reason: `Closed for Public Holiday: ${holiday.name}` };
      }
      return { isOperating: true, reason: 'Operates Monday through Saturday (excluding holidays)' };

    default:
      return { isOperating: true, reason: 'Operating standard schedule' };
  }
}
