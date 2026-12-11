import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useMobileApp } from '../context/MobileAppContext';
import { aiReaderAssistApi } from '../services/api';
import { COLORS } from '../theme';

interface DigitalReaderScreenProps {
  route: { params: { bookId: string; initialChapterIndex?: number } };
}

type ReaderTheme = 'light' | 'sepia' | 'dark';

export const DigitalReaderScreen: React.FC<DigitalReaderScreenProps> = ({ route }) => {
  const {
    books,
    bookmarks,
    addBookmark,
    removeBookmark,
    updateReadingProgress,
  } = useMobileApp();

  const book = books.find((b) => b.id === route.params.bookId);
  const chapters =
    book?.chapters && book.chapters.length > 0
      ? book.chapters
      : [
          {
            id: 'default-chap',
            title: book?.title || 'Overview',
            pageNumber: 1,
            content: `${book?.excerpt || ''}\n\n${book?.description || 'No content available.'}`,
          },
        ];

  const [chapterIndex, setChapterIndex] = useState(route.params.initialChapterIndex || 0);
  const [theme, setTheme] = useState<ReaderTheme>('light');
  const [fontSize, setFontSize] = useState(17);
  const [speaking, setSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiMode, setAiMode] = useState<'summarize' | 'explain' | 'quiz' | 'flashcards'>('summarize');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiEngine, setAiEngine] = useState('');
  const [aiData, setAiData] = useState<any>(null);
  const [quizPicked, setQuizPicked] = useState<Record<number, number>>({});
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});

  const currentChapter = chapters[chapterIndex] || chapters[0];

  const runAi = async (mode: 'summarize' | 'explain' | 'quiz' | 'flashcards') => {
    setAiMode(mode);
    setAiLoading(true);
    setQuizPicked({});
    setFlipped({});
    const res = await aiReaderAssistApi({
      bookTitle: book?.title || 'Book',
      chapterTitle: currentChapter.title,
      content: currentChapter.content,
      mode,
    });
    setAiEngine(res.mode);
    setAiData(res.data);
    setAiLoading(false);
  };

  useEffect(() => {
    if (book) {
      updateReadingProgress(book.id, chapterIndex, chapters.length);
    }
  }, [book?.id, chapterIndex]);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  if (!book) {
    return (
      <View style={styles.center}>
        <Text>Book not found.</Text>
      </View>
    );
  }

  const existingBookmark = bookmarks.find(
    (b) => b.bookId === book.id && b.chapterIndex === chapterIndex
  );

  const speakPassage = (textToSpeak: string) => {
    Speech.stop();
    setSpeaking(true);
    Speech.speak(textToSpeak, {
      rate: speechRate,
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const toggleSpeech = () => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
    } else {
      speakPassage(`${currentChapter.title}. ${currentChapter.content}`);
    }
  };

  const handleToggleBookmark = () => {
    if (existingBookmark) {
      removeBookmark(existingBookmark.id);
      Alert.alert('Bookmark Removed', `Removed bookmark for ${currentChapter.title}`);
    } else {
      addBookmark(book.id, chapterIndex, currentChapter.title);
      Alert.alert('Bookmarked', `Saved bookmark at ${currentChapter.title}`);
    }
  };

  const themeColors =
    theme === 'dark'
      ? { bg: '#0F172A', text: '#F1F5F9', sub: '#94A3B8', bar: '#1E293B' }
      : theme === 'sepia'
      ? { bg: '#F6EFE2', text: '#4A3B32', sub: '#7C6A58', bar: '#EDE2CE' }
      : { bg: '#FFFFFF', text: '#0F172A', sub: '#475569', bar: '#F8FAFC' };

  return (
    <View style={[styles.root, { backgroundColor: themeColors.bg }]}>
      {/* Reader Controls */}
      <View style={[styles.toolbar, { backgroundColor: themeColors.bar }]}>
        <View style={styles.toolGroup}>
          {(['light', 'sepia', 'dark'] as ReaderTheme[]).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setTheme(t)}
              style={[
                styles.themeDot,
                {
                  backgroundColor:
                    t === 'light' ? '#FFFFFF' : t === 'sepia' ? '#F6EFE2' : '#0F172A',
                  borderColor: theme === t ? COLORS.primary : COLORS.slate400,
                  borderWidth: theme === t ? 2 : 1,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.toolGroup}>
          <TouchableOpacity
            style={styles.sizeBtn}
            onPress={() => setFontSize((s) => Math.max(13, s - 2))}
          >
            <Text style={styles.sizeBtnText}>A-</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sizeBtn}
            onPress={() => setFontSize((s) => Math.min(26, s + 2))}
          >
            <Text style={styles.sizeBtnText}>A+</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={handleToggleBookmark}>
            <Ionicons
              name={existingBookmark ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={existingBookmark ? COLORS.primary : themeColors.text}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => {
              setAiOpen(true);
              runAi('summarize');
            }}
          >
            <Ionicons name="sparkles" size={20} color={COLORS.accent} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={toggleSpeech}>
            <Ionicons
              name={speaking ? 'volume-mute' : 'volume-high-outline'}
              size={20}
              color={speaking ? COLORS.danger : themeColors.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      {speaking && (
        <View style={styles.audioBar}>
          <Text style={styles.audioBarText}>Reading Aloud</Text>
          <View style={styles.toolGroup}>
            {[0.8, 1.0, 1.25, 1.5].map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setSpeechRate(r)}
                style={[styles.rateChip, speechRate === r && styles.rateChipActive]}
              >
                <Text style={[styles.rateChipText, speechRate === r && { color: COLORS.black }]}>
                  {r}x
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              onPress={() => {
                Speech.stop();
                setSpeaking(false);
              }}
              style={styles.stopChip}
            >
              <Text style={styles.stopChipText}>Stop</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.chapMeta, { color: themeColors.sub }]}>
          {book.title} • Chapter {chapterIndex + 1} of {chapters.length}
        </Text>
        <Text style={[styles.chapTitle, { color: themeColors.text }]}>
          {currentChapter.title}
        </Text>
        <Text
          style={[
            styles.chapContent,
            { color: themeColors.text, fontSize, lineHeight: fontSize * 1.6 },
          ]}
        >
          {currentChapter.content}
        </Text>
      </ScrollView>

      {/* Bottom Chapter Nav */}
      <View style={[styles.footerNav, { backgroundColor: themeColors.bar }]}>
        <TouchableOpacity
          disabled={chapterIndex === 0}
          onPress={() => {
            Speech.stop();
            setSpeaking(false);
            setChapterIndex((i) => Math.max(0, i - 1));
          }}
          style={[styles.navBtn, chapterIndex === 0 && { opacity: 0.4 }]}
        >
          <Ionicons name="chevron-back" size={18} color={themeColors.text} />
          <Text style={[styles.navText, { color: themeColors.text }]}>Previous</Text>
        </TouchableOpacity>

        <Text style={[styles.pageLabel, { color: themeColors.sub }]}>
          p. {currentChapter.pageNumber}
        </Text>

        <TouchableOpacity
          disabled={chapterIndex >= chapters.length - 1}
          onPress={() => {
            Speech.stop();
            setSpeaking(false);
            setChapterIndex((i) => Math.min(chapters.length - 1, i + 1));
          }}
          style={[styles.navBtn, chapterIndex >= chapters.length - 1 && { opacity: 0.4 }]}
        >
          <Text style={[styles.navText, { color: themeColors.text }]}>Next</Text>
          <Ionicons name="chevron-forward" size={18} color={themeColors.text} />
        </TouchableOpacity>
      </View>

      <Modal visible={aiOpen} animationType="slide" onRequestClose={() => setAiOpen(false)}>
        <View style={styles.aiRoot}>
          <View style={styles.aiHead}>
            <Text style={styles.aiTitle}>AI Study Assistant</Text>
            <TouchableOpacity onPress={() => setAiOpen(false)}>
              <Ionicons name="close" size={24} color={COLORS.black} />
            </TouchableOpacity>
          </View>
          <View style={styles.aiModes}>
            {([
              ['summarize', 'Summarize'],
              ['explain', 'Explain'],
              ['quiz', '5 MCQ'],
              ['flashcards', 'Cards'],
            ] as const).map(([id, label]) => (
              <TouchableOpacity
                key={id}
                style={[styles.aiModeBtn, aiMode === id && styles.aiModeBtnActive]}
                onPress={() => runAi(id)}
              >
                <Text style={[styles.aiModeText, aiMode === id && { color: COLORS.white }]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
            {!!aiEngine && (
              <Text style={styles.aiEngine}>
                Engine: {aiEngine === 'gemini' ? 'Google Gemini AI' : 'Smart Study Engine'}
              </Text>
            )}
            {aiLoading && <ActivityIndicator size="large" color={COLORS.black} />}
            {!aiLoading && aiData && aiMode === 'summarize' && (
              <>
                <View style={styles.aiCard}>
                  <View style={styles.aiCardHeadRow}>
                    <Text style={styles.aiCardTitle}>Summary</Text>
                    <TouchableOpacity
                      style={styles.listenBtn}
                      onPress={() => speakPassage(`${currentChapter.title}. ${aiData.summary}`)}
                    >
                      <Ionicons name="volume-high" size={14} color={COLORS.white} />
                      <Text style={styles.listenBtnText}>Listen</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.aiText}>{aiData.summary}</Text>
                  {aiData.stats && (
                    <Text style={styles.aiEngine}>
                      {aiData.stats.summaryWords}w / {aiData.stats.originalWords}w • {aiData.stats.compressionPercent}% shorter • ~{aiData.stats.readTimeSec}s
                    </Text>
                  )}
                </View>
                {Array.isArray(aiData.keywords) && aiData.keywords.length > 0 && (
                  <View style={styles.kwRow}>
                    {aiData.keywords.map((kw: string, i: number) => (
                      <Text key={i} style={styles.kwChip}>#{kw}</Text>
                    ))}
                  </View>
                )}
                {(aiData.takeaways || []).map((t: string, i: number) => (
                  <View key={i} style={styles.aiCard}>
                    <Text style={styles.aiText}>• {t}</Text>
                  </View>
                ))}
              </>
            )}
            {!aiLoading && aiData && aiMode === 'explain' && (
              <>
                <View style={styles.aiCard}>
                  <Text style={styles.aiCardTitle}>Simple Explanation</Text>
                  <Text style={styles.aiText}>{aiData.explanation}</Text>
                </View>
                {!!aiData.analogy && (
                  <View style={styles.aiCard}>
                    <Text style={styles.aiCardTitle}>Analogy</Text>
                    <Text style={styles.aiText}>{aiData.analogy}</Text>
                  </View>
                )}
              </>
            )}
            {!aiLoading && aiData && aiMode === 'quiz' &&
              (aiData.questions || []).map((q: any, qi: number) => (
                <View key={qi} style={styles.aiCard}>
                  <Text style={styles.aiCardTitle}>{qi + 1}. {q.question}</Text>
                  {(q.options || []).map((opt: string, oi: number) => {
                    const picked = quizPicked[qi];
                    const correct = q.correctIndex === oi;
                    return (
                      <TouchableOpacity
                        key={oi}
                        style={[
                          styles.optBtn,
                          picked !== undefined && correct && { backgroundColor: COLORS.successLight, borderColor: COLORS.success },
                          picked === oi && !correct && { backgroundColor: COLORS.dangerLight, borderColor: COLORS.danger },
                        ]}
                        onPress={() => setQuizPicked((p) => ({ ...p, [qi]: oi }))}
                      >
                        <Text style={styles.aiText}>{opt}</Text>
                      </TouchableOpacity>
                    );
                  })}
                  {quizPicked[qi] !== undefined && !!q.explanation && (
                    <Text style={styles.aiEngine}>{q.explanation}</Text>
                  )}
                </View>
              ))}
            {!aiLoading && aiData && aiMode === 'flashcards' &&
              (aiData.flashcards || []).map((fc: any, i: number) => (
                <TouchableOpacity
                  key={i}
                  style={styles.aiCard}
                  onPress={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
                >
                  <Text style={styles.aiEngine}>{flipped[i] ? 'ANSWER' : `CARD ${i + 1} (tap to flip)`}</Text>
                  <Text style={styles.aiCardTitle}>{flipped[i] ? fc.back : fc.front}</Text>
                </TouchableOpacity>
              ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.slate200,
  },
  toolGroup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  themeDot: { width: 24, height: 24, borderRadius: 12 },
  sizeBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: COLORS.slate200,
  },
  sizeBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.slate900 },
  iconBtn: { padding: 4 },
  body: { padding: 20, paddingBottom: 40 },
  chapMeta: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  chapTitle: { fontSize: 21, fontWeight: '800', marginBottom: 16 },
  chapContent: { fontWeight: '400' },
  footerNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate200,
  },
  navBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 6 },
  navText: { fontSize: 14, fontWeight: '700' },
  pageLabel: { fontSize: 12, fontWeight: '700' },
  aiRoot: { flex: 1, backgroundColor: COLORS.white, paddingTop: 44 },
  aiHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.black,
  },
  aiTitle: { fontSize: 18, fontWeight: '900', color: COLORS.black },
  aiModes: { flexDirection: 'row', gap: 8, padding: 12 },
  aiModeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.black,
    alignItems: 'center',
  },
  aiModeBtnActive: { backgroundColor: COLORS.black },
  aiModeText: { fontSize: 12, fontWeight: '800', color: COLORS.black },
  aiEngine: { fontSize: 11, fontWeight: '700', color: COLORS.slate600 },
  aiCard: {
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  aiCardTitle: { fontSize: 14, fontWeight: '900', color: COLORS.black },
  aiText: { fontSize: 13, fontWeight: '600', color: COLORS.slate800, lineHeight: 19 },
  optBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    borderRadius: 10,
    padding: 9,
  },
  audioBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.black,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  audioBarText: { color: COLORS.white, fontSize: 11, fontWeight: '800' },
  rateChip: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  rateChipActive: { backgroundColor: COLORS.white },
  rateChipText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  stopChip: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: COLORS.danger,
  },
  stopChipText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  aiCardHeadRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  listenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.black,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  listenBtnText: { color: COLORS.white, fontSize: 11, fontWeight: '800' },
  kwRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  kwChip: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.black,
    backgroundColor: COLORS.slate100,
    borderWidth: 1,
    borderColor: COLORS.black,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
});
