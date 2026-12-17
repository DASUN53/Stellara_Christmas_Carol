export interface EventConfig {
  brandTitle: string;
  brandSubtitle: string;
  dateConfirmed: boolean;
  comingSoonLabel: string;
  stayTunedNote: string;
  dateDisplay: string;
  timeDisplay: string;
  doorsOpen: string;
  venue: string;
  universityName: string;
  organizedBy: string;
  targetDateIso: string;
  teaserVideoSrc: string;
  calendar: {
    startIso: string;
    endIso: string;
  };
}

export const EVENT_CONFIG: EventConfig = {
  brandTitle: 'STELLARA',
  brandSubtitle: 'A CHRISTMAS AFTERGLOW',
  dateConfirmed: false,
  comingSoonLabel: 'Coming Soon',
  stayTunedNote:
    'The official date, time, and venue will be unveiled soon. Keep watching the stars for our next announcement.',
  dateDisplay: 'To Be Announced',
  timeDisplay: 'To Be Announced',
  doorsOpen: '',
  venue: 'To Be Announced',
  universityName: 'Sabaragamuwa University Of Sri Lanka',
  organizedBy: 'Catholic and Christian Movement',
  targetDateIso: '2027-01-16T18:30:00+05:30',
  teaserVideoSrc: '/videos/christmas-carol.mp4',
  calendar: {
    startIso: '20270116T183000',
    endIso: '20270116T213000',
  },
};

export function downloadCalendarInvite(): void {
  const { brandTitle, brandSubtitle, venue, organizedBy, calendar } =
    EVENT_CONFIG;
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//STELLARA//A Christmas Afterglow//EN',
    'BEGIN:VEVENT',
    `DTSTART:${calendar.startIso}`,
    `DTEND:${calendar.endIso}`,
    `SUMMARY:${brandTitle} — ${brandSubtitle}`,
    `LOCATION:${venue}`,
    `DESCRIPTION:Organized by ${organizedBy}. Join us for an unforgettable evening celebrating the spirit of Christmas through carols.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'stellara-christmas-afterglow.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
