import React from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMobileApp } from '../context/MobileAppContext';
import { COLORS } from '../theme';

interface BookDetailsScreenProps {
  route: { params: { bookId: string } };
  navigation: any;
}

export const BookDetailsScreen: React.FC<BookDetailsScreenProps> = ({ route, navigation }) => {
  const {
    books,
    getLibraryItem,
    addToShelf,
    toggleFavorite,
    toggleDownloadBook,
    borrowBook,
  } = useMobileApp();

  const book = books.find((b) => b.id === route.params.bookId);
  if (!book) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Book not found.</Text>
      </View>
    );
  }

  const libItem = getLibraryItem(book.id);

  const handleBorrow = async () => {
    const res = await borrowBook(book.id);
    Alert.alert(res.ok ? 'Borrow Confirmed' : 'Notice', res.message);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroRow}>
        <Image source={{ uri: book.coverUrl }} style={styles.cover} />
        <View style={{ flex: 1 }}>
          <Text style={styles.category}>{book.category}</Text>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.author}>by {book.author}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={15} color={COLORS.warning} />
            <Text style={styles.ratingText}>
              {book.rating} ({book.reviewCount} reviews)
            </Text>
          </View>
          <View style={styles.metaChips}>
            <Text style={styles.metaChip}>{book.format.toUpperCase()}</Text>
            <Text style={styles.metaChip}>{book.pages} pages</Text>
            {book.locationShelf && <Text style={styles.metaChip}>{book.locationShelf}</Text>}
          </View>
        </View>
      </View>

      {/* Primary Actions */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('DigitalReader', { bookId: book.id })}
        >
          <Ionicons name="book-outline" size={18} color={COLORS.white} />
          <Text style={styles.primaryBtnText}>Read Digital Copy</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={handleBorrow}>
          <Ionicons name="library-outline" size={18} color={COLORS.primary} />
          <Text style={styles.secondaryBtnText}>
            Borrow ({book.availableCopies}/{book.totalCopies})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Quick Tools */}
      <View style={styles.toolsRow}>
        <TouchableOpacity
          style={styles.toolBtn}
          onPress={() => {
            addToShelf(book.id, 'want_to_read');
            Alert.alert('Saved', 'Added to your Want to Read shelf.');
          }}
        >
          <Ionicons
            name={libItem ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={COLORS.slate800}
          />
          <Text style={styles.toolText}>{libItem ? 'In Library' : 'Save'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toolBtn} onPress={() => toggleFavorite(book.id)}>
          <Ionicons
            name={libItem?.isFavorite ? 'heart' : 'heart-outline'}
            size={18}
            color={libItem?.isFavorite ? COLORS.danger : COLORS.slate800}
          />
          <Text style={styles.toolText}>Favorite</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.toolBtn}
          onPress={() => {
            toggleDownloadBook(book.id);
            Alert.alert(
              libItem?.isDownloaded ? 'Removed Offline Copy' : 'Downloaded Offline',
              libItem?.isDownloaded
                ? 'Book removed from offline storage.'
                : 'Book saved locally for offline reading.'
            );
          }}
        >
          <Ionicons
            name={libItem?.isDownloaded ? 'cloud-done' : 'cloud-download-outline'}
            size={18}
            color={libItem?.isDownloaded ? COLORS.success : COLORS.slate800}
          />
          <Text style={styles.toolText}>{libItem?.isDownloaded ? 'Offline Ready' : 'Download'}</Text>
        </TouchableOpacity>
      </View>

      {/* Description */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Synopsis</Text>
        <Text style={styles.description}>{book.description}</Text>
        <Text style={styles.isbnText}>
          ISBN: {book.isbn} • Publisher: {book.publisher || 'Library Press'} ({book.publishYear || 2023})
        </Text>
      </View>

      {/* Chapters */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          Chapters ({book.chapters?.length || 0})
        </Text>
        {(book.chapters && book.chapters.length > 0
          ? book.chapters
          : [{ id: 'ch-0', title: 'Full Book Preview', pageNumber: 1, content: book.description }]
        ).map((chap, idx) => (
          <TouchableOpacity
            key={chap.id}
            style={styles.chapterRow}
            onPress={() =>
              navigation.navigate('DigitalReader', {
                bookId: book.id,
                initialChapterIndex: idx,
              })
            }
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.chapterTitle}>{chap.title}</Text>
              <Text style={styles.chapterPage}>Starts on page {chap.pageNumber}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.slate400} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 18, paddingBottom: 36 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: 15, color: COLORS.slate600 },
  heroRow: { flexDirection: 'row', gap: 14, marginBottom: 18 },
  cover: { width: 105, height: 152, borderRadius: 14, backgroundColor: COLORS.slate100 },
  category: { fontSize: 11, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' },
  title: { fontSize: 19, fontWeight: '800', color: COLORS.slate900, marginTop: 4 },
  author: { fontSize: 13, color: COLORS.slate600, marginTop: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  ratingText: { fontSize: 12, fontWeight: '700', color: COLORS.slate800 },
  metaChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  metaChip: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.slate800,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.slate900,
    borderRadius: 14,
    paddingVertical: 13,
  },
  primaryBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 14,
    paddingVertical: 13,
  },
  secondaryBtnText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
  toolsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  toolBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    borderRadius: 12,
    paddingVertical: 10,
  },
  toolText: { fontSize: 12, fontWeight: '700', color: COLORS.slate800 },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.slate900, marginBottom: 8 },
  description: { fontSize: 14, lineHeight: 21, color: COLORS.slate600 },
  isbnText: { fontSize: 11, color: COLORS.slate400, marginTop: 10, fontWeight: '600' },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate100,
  },
  chapterTitle: { fontSize: 13, fontWeight: '700', color: COLORS.slate900 },
  chapterPage: { fontSize: 11, color: COLORS.slate600, marginTop: 2 },
});
