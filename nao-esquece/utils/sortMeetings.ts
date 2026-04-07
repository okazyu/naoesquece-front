import { Meeting } from '../types/meetings';

function parseMeetingDateTime(meeting: Meeting): number {
  if (!meeting.date || !meeting.startTime) {
    return Number.MAX_SAFE_INTEGER;
  }

  const isoString = `${meeting.date}T${meeting.startTime}:00`;
  const parsedDate = new Date(isoString);

  const time = parsedDate.getTime();

  if (Number.isNaN(time)) {
    return Number.MAX_SAFE_INTEGER;
  }

  return time;
}

export function sortMeetingsByDateTime(meetings: Meeting[]): Meeting[] {
  return [...meetings].sort((a, b) => {
    const aTime = parseMeetingDateTime(a);
    const bTime = parseMeetingDateTime(b);

    return aTime - bTime;
  });
}