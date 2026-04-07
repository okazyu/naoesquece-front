export type Meeting = {
  id: string;
  title: string;
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  link: string | null;
};

export type ParsedMeeting = {
  title: string;
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  link: string | null;
  confidence: number;
  warnings: string[];
};