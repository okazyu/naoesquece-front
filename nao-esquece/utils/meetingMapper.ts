import { Meeting } from "../types/meetings";
import { MeetingResponse, CreateMeetingPayload } from "../services/meetingsApi";

function splitDateTime(value: string | null): { date: string | null; time: string | null } {
  if (!value) {
    return { date: null, time: null };
  }

  const dateObj = new Date(value);

  if (Number.isNaN(dateObj.getTime())) {
    return { date: null, time: null };
  }

  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  const hours = String(dateObj.getHours()).padStart(2, "0");
  const minutes = String(dateObj.getMinutes()).padStart(2, "0");

  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}`,
  };
}

export function mapMeetingResponseToMeeting(meeting: MeetingResponse): Meeting {
  const start = splitDateTime(meeting.startAt);
  const end = splitDateTime(meeting.endAt);

  return {
    id: meeting.id,
    title: meeting.title,
    date: start.date,
    startTime: start.time,
    endTime: end.time,
    link: meeting.link,
  };
}

export function mapDraftToCreatePayload(
  draft: Meeting,
  sourceText: string
): CreateMeetingPayload {
  const startAt =
    draft.date && draft.startTime
      ? `${draft.date}T${draft.startTime}:00`
      : null;

  const endAt =
    draft.date && draft.endTime
      ? `${draft.date}T${draft.endTime}:00`
      : null;

  return {
    title: draft.title,
    startAt,
    endAt,
    link: draft.link,
    sourceText: sourceText || null,
  };
}