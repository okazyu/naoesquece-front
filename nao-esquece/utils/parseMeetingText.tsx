import { ParsedMeeting } from '../types/meetings';

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function formatDate(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addDays(base: Date, days: number) {
  const next = new Date(base);
  next.setDate(base.getDate() + days);
  return next;
}

function extractLink(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : null;
}

function extractTime(text: string): string | null {
  const normalized = text.toLowerCase();

  const patterns = [
    /\b(\d{1,2})[:h](\d{2})\b/,   // 14:30 | 14h30
    /\b(\d{1,2})h\b/,             // 14h
    /\bàs\s+(\d{1,2})\b/,         // às 14
    /\bas\s+(\d{1,2})\b/,         // as 14
  ];

  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (!match) continue;

    const hour = Number(match[1]);
    const minute = match[2] ? Number(match[2]) : 0;

    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
      return `${pad(hour)}:${pad(minute)}`;
    }
  }

  return null;
}

function extractDate(text: string): string | null {
  const normalized = text.toLowerCase();
  const today = new Date();

  if (normalized.includes('hoje')) {
    return formatDate(today);
  }

  if (normalized.includes('amanhã') || normalized.includes('amanha')) {
    return formatDate(addDays(today, 1));
  }

  const fullDateMatch = normalized.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if (fullDateMatch) {
    const day = Number(fullDateMatch[1]);
    const month = Number(fullDateMatch[2]);
    let year = fullDateMatch[3] ? Number(fullDateMatch[3]) : today.getFullYear();

    if (year < 100) {
      year += 2000;
    }

    if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
      return `${year}-${pad(month)}-${pad(day)}`;
    }
  }

  return null;
}

function suggestTitle(text: string): string {
  const normalized = text.toLowerCase();

  if (normalized.includes('meet')) return 'Reunião no Google Meet';
  if (normalized.includes('zoom')) return 'Reunião no Zoom';
  if (normalized.includes('teams')) return 'Reunião no Teams';
  if (normalized.includes('reunião') || normalized.includes('reuniao')) return 'Reunião';

  return 'Compromisso';
}

function buildWarnings(date: string | null, time: string | null, link: string | null) {
  const warnings: string[] = [];

  if (!date) warnings.push('Não consegui identificar a data.');
  if (!time) warnings.push('Não consegui identificar o horário.');
  if (!link) warnings.push('Não encontrei link de reunião.');

  return warnings;
}

export function parseMeetingText(text: string): ParsedMeeting {
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      title: 'Compromisso',
      date: null,
      startTime: null,
      endTime: null,
      link: null,
      confidence: 0,
      warnings: ['Digite ou cole uma mensagem para analisar.'],
    };
  }

  const date = extractDate(trimmed);
  const startTime = extractTime(trimmed);
  const link = extractLink(trimmed);
  const title = suggestTitle(trimmed);

  let confidence = 0.2;
  if (date) confidence += 0.3;
  if (startTime) confidence += 0.3;
  if (link) confidence += 0.2;

  return {
    title,
    date,
    startTime,
    endTime: null,
    link,
    confidence: Number(confidence.toFixed(2)),
    warnings: buildWarnings(date, startTime, link),
  };
}