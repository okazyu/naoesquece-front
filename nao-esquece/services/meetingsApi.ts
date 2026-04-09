export type MeetingResponse = {
  id: string;
  title: string;
  startAt: string | null;
  endAt: string | null;
  link: string | null;
  sourceText: string | null;
  createdAt: string;
};

export type CreateMeetingPayload = {
  title: string;
  startAt: string | null;
  endAt: string | null;
  link: string | null;
  sourceText: string | null;
};

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

if (!BASE_URL) {
  throw new Error("EXPO_PUBLIC_API_BASE_URL não foi definida no .env");
}

function createTimeoutSignal(timeoutMs = 8000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  return {
    signal: controller.signal,
    clear: () => clearTimeout(timeoutId),
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export async function getMeetings() {
  const timeout = createTimeoutSignal();

  try {
    const response = await fetch(`${BASE_URL}/meetings`, {
      signal: timeout.signal,
    });

    return await handleResponse<any[]>(response);
  } finally {
    timeout.clear();
  }
}

export async function createMeeting(payload: any) {
  console.log("POST:", `${BASE_URL}/meetings`);
  console.log("BODY:", payload);

  const timeout = createTimeoutSignal();

  try {
    const response = await fetch(`${BASE_URL}/meetings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: timeout.signal,
    });

    return await handleResponse<any>(response);
  } finally {
    timeout.clear();
  }
}

export async function deleteMeeting(id: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/meetings/${id}`, {
    method: "DELETE",
  });

  await handleResponse<void>(response);
}