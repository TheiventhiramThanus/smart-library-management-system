import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMobileApp } from '../context/MobileAppContext';
import { COLORS } from '../theme';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const {
    currentUser,
    books,
    myLibrary,
    borrowRecords,
    serverReachable,
    databaseConnected,
  } = useMobileApp();

  const readingItems = myLibrary.filter((i) => i.shelf === 'reading');
  const continueBook = readingItems.length
    ? books.find((b) => b.id === readingItems[0].bookId)
    : books[0];
  const continueProgress = readingItems[0]?.progressPercent ?? 25;

  const activeLoans = borrowRecords.filter(
    (r) =>
      (r.userId === currentUser?.id || r.userEmail.toLowerCase() === currentUser?.email.toLowerCase()) &&
      (r.status === 'active' || r.status === 'overdue')
  );

  const featuredBooks = books.filter((b) => b.isFeatured || b.isTrending).slice(0, 6);
  const downloadedCount = myLibrary.filter((i) => i.isDownloaded).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{currentUser?.name || 'Scholar'}</Text>
          </View>
          <TouchableOpacity
            style={styles.scanQuickBtn}
            onPress={() => navigation.navigate('Scanner')}
          >
            <Ionicons name="qr-code-outline" size={20} color={COLORS.white} />
            <Text style={styles.scanQuickText}>Scan</Text>
          </TouchableOpacity>
        </View>

        {/* Connection Pill */}
        <View style={styles.syncPill}>
          <Ionicons
            name={databaseConnected ? 'cloud-done' : 'phone-portrait-outline'}
            size={15}
            color={databaseConnected ? COLORS.success : COLORS.primary}
          />
          <Text style={styles.syncText}>
            {serverReachable && databaseConnected
              ? 'Synced with SmartLibrary Server'
              : `Offline-ready (${downloadedCount} books downloaded)`}
          </Text>
        </View>

        {/* Search shortcut */}
        <TouchableOpacity
          style={styles.searchShortcut}
          onPress={() => navigation.navigate('Catalog')}
        >
          <Ionicons name="search" size={18} color={COLORS.slate400} />
          <Text style={styles.searchPlaceholder}>Search books, authors, ISBN, or topics...</Text>
        </TouchableOpacity>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{activeLoans.length}</Text>
            <Text style={styles.statLabel}>Active Loans</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{downloadedCount}</Text>
            <Text style={styles.statLabel}>Offline Books</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{currentUser?.dailyGoalMinutes || 30}m</Text>
            <Text style={styles.statLabel}>Daily Goal</Text>
          </View>
        </View>

        {/* Continue Reading */}
        {continueBook && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Continue Reading</Text>
            <TouchableOpacity
              style={styles.continueCard}
              onPress={() => navigation.navigate('DigitalReader', { bookId: continueBook.id })}
            >
              <Image source={{ uri: continueBook.coverUrl }} style={styles.continueCover} />
              <View style={{ flex: 1 }}>
                <Text style={styles.bookCategory}>{continueBook.category}</Text>
                <Text style={styles.continueTitle} numberOfLines={2}>
                  {continueBook.title}
                </Text>
                <Text style={styles.continueAuthor}>{continueBook.author}</Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${continueProgress}%` }]} />
                </View>
                <View style={styles.continueFooter}>
                  <Text style={styles.progressText}>{continueProgress}% completed</Text>
                  <View style={styles.readNowChip}>
                    <Ionicons name="book-outline" size={13} color={COLORS.white} />
                    <Text style={styles.readNowText}>Open Reader</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Featured Books */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured & Trending</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Catalog')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {featuredBooks.map((book) => (
              <TouchableOpacity
                key={book.id}
                style={styles.featuredCard}
                onPress={() => navigation.navigate('BookDetails', { bookId: book.id })}
              >
                <Image source={{ uri: book.coverUrl }} style={styles.featuredCover} />
                <Text style={styles.featuredTitle} numberOfLines={2}>
                  {book.title}
                </Text>
                <Text style={styles.featuredAuthor} numberOfLines={1}>
                  {book.author}
                </Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={12} color={COLORS.warning} />
                  <Text style={styles.ratingText}>{book.rating}</Text>
                  <Text style={styles.formatBadge}>{book.format.toUpperCase()}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 18, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  greeting: { fontSize: 13, color: COLORS.slate600, fontWeight: '600' },
  userName: { fontSize: 22, fontWeight: '800', color: COLORS.slate900 },
  scanQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.slate900,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  scanQuickText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  syncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 14,
  },
  syncText: { fontSize: 12, fontWeight: '600', color: COLORS.slate600 },
  searchShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 16,
  },
  searchPlaceholder: { color: COLORS.slate400, fontSize: 14 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
  },
  statValue: { fontSize: 20, fontWeight: '800', color: COLORS.slate900 },
  statLabel: { fontSize: 11, fontWeight: '600', color: COLORS.slate600, marginTop: 2 },
  section: { marginBottom: 22 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.slate900, marginBottom: 10 },
  seeAll: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  continueCard: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  continueCover: { width: 82, height: 114, borderRadius: 12, backgroundColor: COLORS.slate100 },
  bookCategory: { fontSize: 11, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase' },
  continueTitle: { fontSize: 15, fontWeight: '800', color: COLORS.slate900, marginTop: 2 },
  continueAuthor: { fontSize: 12, color: COLORS.slate600, marginTop: 2 },
  progressTrack: {
    height: 6,
    backgroundColor: COLORS.slate100,
    borderRadius: 4,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  continueFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  progressText: { fontSize: 11, fontWeight: '700', color: COLORS.slate600 },
  readNowChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.slate900,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  readNowText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  featuredCard: {
    width: 150,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  featuredCover: { width: '100%', height: 165, borderRadius: 10, backgroundColor: COLORS.slate100 },
  featuredTitle: { fontSize: 13, fontWeight: '800', color: COLORS.slate900, marginTop: 8 },
  featuredAuthor: { fontSize: 11, color: COLORS.slate600, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  ratingText: { fontSize: 11, fontWeight: '700', color: COLORS.slate800, flex: 1 },
  formatBadge: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
});
