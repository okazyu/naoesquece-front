import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function setupNotifications() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    throw new Error("Permissão de notificação não concedida.");
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("meetings", {
      name: "Lembretes de reuniões",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
}

export async function scheduleMeetingNotification(params: {
  meetingId: string;
  title: string;
  startAt: string | null;
}) {
  if (!params.startAt) return null;

  const startDate = new Date(params.startAt);

  if (Number.isNaN(startDate.getTime())) return null;

  const notifyAt = new Date(startDate.getTime() - 15 * 60 * 1000);

  if (notifyAt <= new Date()) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Reunião chegando",
      body: `${params.title} começa às ${formatTime(startDate)}`,
      data: {
        meetingId: params.meetingId,
        url: "/",
      },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: notifyAt,
      channelId: "meetings",
    },
  });
}

function formatTime(date: Date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}