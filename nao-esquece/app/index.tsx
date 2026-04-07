import { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { parseMeetingText } from '../utils/parseMeetingText';
import { Meeting } from '../types/meetings';
import { sortMeetingsByDateTime } from '../utils/sortMeetings';

const STORAGE_KEY = '@naoPerde:meetings';

export default function HomeScreen() {
  const [message, setMessage] = useState('');
  const [draft, setDraft] = useState<Meeting | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMeetings();
  }, []);

  async function loadMeetings() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsedMeetings: Meeting[] = JSON.parse(stored);
        setMeetings(sortMeetingsByDateTime(parsedMeetings));
      }
    } catch (error) {
      console.log('Erro ao carregar reuniões:', error);
    } finally {
      setLoading(false);
    }
  }

  async function persistMeetings(updatedMeetings: Meeting[]) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMeetings));
    } catch (error) {
      console.log('Erro ao salvar reuniões:', error);
    }
  }

  function handleParse() {
    const parsed = parseMeetingText(message);

    setDraft({
      id: Date.now().toString(),
      title: parsed.title,
      date: parsed.date,
      startTime: parsed.startTime,
      endTime: parsed.endTime,
      link: parsed.link,
    });
  }

  async function handleSave() {
    if (!draft) return;

    const updatedMeetings = sortMeetingsByDateTime([...meetings, draft]);
    setMeetings(updatedMeetings);
    await persistMeetings(updatedMeetings);

    setDraft(null);
    setMessage('');
  }

  async function handleDelete(id: string) {
    const updatedMeetings = sortMeetingsByDateTime(
      meetings.filter((meeting) => meeting.id !== id)
    );

    setMeetings(updatedMeetings);
    await persistMeetings(updatedMeetings);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Don't Forget!</Text>

        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Cole a mensagem do WhatsApp..."
          placeholderTextColor="#94a3b8"
          multiline
          style={styles.input}
        />

        <Pressable style={styles.button} onPress={handleParse}>
          <Text style={styles.buttonText}>Analisar</Text>
        </Pressable>

        {draft && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Editar reunião</Text>

            <Field
              label="Título"
              value={draft.title}
              onChange={(v) => setDraft({ ...draft, title: v })}
            />
            <Field
              label="Data"
              value={draft.date}
              onChange={(v) => setDraft({ ...draft, date: v })}
            />
            <Field
              label="Hora início"
              value={draft.startTime}
              onChange={(v) => setDraft({ ...draft, startTime: v })}
            />
            <Field
              label="Hora fim"
              value={draft.endTime}
              onChange={(v) => setDraft({ ...draft, endTime: v })}
            />
            <Field
              label="Link"
              value={draft.link}
              onChange={(v) => setDraft({ ...draft, link: v })}
            />

            <Pressable style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.buttonText}>Salvar reunião</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.list}>
          <Text style={styles.cardTitle}>Próximas reuniões</Text>

          {loading ? (
            <Text style={styles.empty}>Carregando...</Text>
          ) : meetings.length === 0 ? (
            <Text style={styles.empty}>Nenhuma reunião ainda</Text>
          ) : (
            meetings.map((m) => (
              <View key={m.id} style={styles.meeting}>
                <Text style={styles.meetingTitle}>{m.title}</Text>
                <Text style={styles.meetingText}>
                  {m.date ?? 'Sem data'} {m.startTime ?? ''}
                </Text>

                {m.link ? <Text style={styles.link}>{m.link}</Text> : null}

                <Pressable
                  style={styles.deleteButton}
                  onPress={() => handleDelete(m.id)}
                >
                  <Text style={styles.deleteButtonText}>Excluir</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string | null;
  onChange: (v: string) => void;
}) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value ?? ''}
        onChangeText={onChange}
        style={styles.field}
        placeholderTextColor="#64748b"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  container: {
    padding: 20,
    gap: 12,
  },
  title: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    color: '#fff',
    minHeight: 120,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#16a34a',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  deleteButton: {
    backgroundColor: '#7f1d1d',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 16,
    gap: 10,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  label: {
    color: '#93c5fd',
    fontSize: 12,
    marginBottom: 4,
  },
  field: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 10,
    color: '#fff',
  },
  list: {
    marginTop: 10,
    gap: 10,
  },
  meeting: {
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 12,
  },
  meetingTitle: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  meetingText: {
    color: '#cbd5f5',
    marginTop: 4,
  },
  link: {
    color: '#60a5fa',
    fontSize: 12,
    marginTop: 6,
  },
  empty: {
    color: '#94a3b8',
  },
});