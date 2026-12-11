import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useMobileApp } from '../context/MobileAppContext';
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

  const currentChapter = chapters[chapterIndex] || chapters[0];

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

  const toggleSpeech = () => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      Speech.speak(`${currentChapter.title}. ${currentChapter.content}`, {
        onDone: () => setSpeaking(false),
        onStopped: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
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
          <TouchableOpacity style={styles.iconBtn} onPress={toggleSpeech}>
            <Ionicons
              name={speaking ? 'volume-mute' : 'volume-high-outline'}
              size={20}
              color={speaking ? COLORS.danger : themeColors.text}
            />
          </TouchableOpacity>
        </View>
      </View>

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
});
