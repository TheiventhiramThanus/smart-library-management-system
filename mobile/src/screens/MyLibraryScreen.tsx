import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMobileApp } from '../context/MobileAppContext';
import { sendDueReminderNotification } from '../services/notifications';
import { COLORS } from '../theme';

interface MyLibraryScreenProps {
  navigation: any;
}

export const MyLibraryScreen: React.FC<MyLibraryScreenProps> = ({ navigation }) => {
  const {
    books,
    myLibrary,
    borrowRecords,
    currentUser,
    renewBorrowRecord,
    toggleDownloadBook,
  } = useMobileApp();

  const [tab, setTab] = useState<'shelves' | 'loans' | 'offline'>('shelves');

  const shelfBooks = myLibrary
    .map((item) => ({
      item,
      book: books.find((b) => b.id === item.bookId),
    }))
    .filter((entry) => Boolean(entry.book));

  const offlineBooks = shelfBooks.filter((entry) => entry.item.isDownloaded);

  const myLoans = borrowRecords.filter(
    (r) =>
      r.userId === currentUser?.id ||
      r.userEmail.toLowerCase() === (currentUser?.email || '').toLowerCase()
  );

  const handleReminder = async (title: string, dueDate: string) => {
    const sent = await sendDueReminderNotification(title, dueDate);
    Alert.alert(
      sent ? 'Reminder Scheduled' : 'Notification Notice',
      sent
        ? `A local reminder notification for "${title}" will appear in 3 seconds.`
        : 'Notifications require a physical device (Expo Go) with permission enabled.'
    );
  };

  const handleRenew = async (id: string) => {
    const res = await renewBorrowRecord(id);
    Alert.alert(res.ok ? 'Loan Renewed' : 'Cannot Renew', res.message);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Library</Text>
      </View>

      <View style={styles.tabRow}>
        {[
          { key: 'shelves', label: `Saved (${shelfBooks.length})` },
          { key: 'offline', label: `Offline (${offlineBooks.length})` },
          { key: 'loans', label: `Loans (${myLoans.length})` },
        ].map((t) => {
          const active = tab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTab(t.key as any)}
              style={[styles.tabBtn, active && styles.tabBtnActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {tab === 'loans' ? (
        <FlatList
          data={myLoans}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No active or past loans found.</Text>
          }
          renderItem={({ item }) => {
            const isOverdue = item.status === 'overdue';
            const isReturned = item.status === 'returned';
            return (
              <View style={styles.loanCard}>
                <View style={styles.loanHeader}>
                  <Text style={styles.loanTitle} numberOfLines={2}>
                    {item.bookTitle}
                  </Text>
                  <Text
                    style={[
                      styles.statusBadge,
                      {
                        color: isReturned
                          ? COLORS.slate600
                          : isOverdue
                          ? COLORS.danger
                          : COLORS.success,
                        backgroundColor: isReturned
                          ? COLORS.slate100
                          : isOverdue
                          ? COLORS.dangerLight
                          : COLORS.successLight,
                      },
                    ]}
                  >
                    {item.status.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.loanMeta}>
                  Due: {new Date(item.dueDate).toLocaleDateString()} • Renewals: {item.renewalCount}/2
                </Text>
                {!isReturned && (
                  <View style={styles.loanActions}>
                    <TouchableOpacity
                      style={styles.actionOutline}
                      onPress={() => handleRenew(item.id)}
                    >
                      <Ionicons name="refresh" size={14} color={COLORS.primary} />
                      <Text style={styles.actionOutlineText}>Renew (+7d)</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionSolid}
                      onPress={() => handleReminder(item.bookTitle, item.dueDate)}
                    >
                      <Ionicons name="notifications-outline" size={14} color={COLORS.white} />
                      <Text style={styles.actionSolidText}>Remind Me</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          }}
        />
      ) : (
        <FlatList
          data={tab === 'offline' ? offlineBooks : shelfBooks}
          keyExtractor={(entry) => entry.item.bookId}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {tab === 'offline'
                ? 'No books downloaded for offline reading yet.'
                : 'Your library shelf is empty. Explore Catalog to save books.'}
            </Text>
          }
          renderItem={({ item: entry }) => {
            const book = entry.book!;
            return (
              <TouchableOpacity
                style={styles.shelfCard}
                onPress={() => navigation.navigate('BookDetails', { bookId: book.id })}
              >
                <Image source={{ uri: book.coverUrl }} style={styles.cover} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.shelfTag}>
                    {entry.item.shelf.replace('_', ' ').toUpperCase()}
                  </Text>
                  <Text style={styles.bookTitle} numberOfLines={2}>
                    {book.title}
                  </Text>
                  <Text style={styles.bookAuthor}>{book.author}</Text>
                  <View style={styles.cardFooter}>
                    <TouchableOpacity
                      style={styles.readBtn}
                      onPress={() => navigation.navigate('DigitalReader', { bookId: book.id })}
                    >
                      <Ionicons name="book-outline" size={14} color={COLORS.white} />
                      <Text style={styles.readBtnText}>Read</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.downloadBtn}
                      onPress={() => toggleDownloadBook(book.id)}
                    >
                      <Ionicons
                        name={entry.item.isDownloaded ? 'cloud-done' : 'cloud-download-outline'}
                        size={16}
                        color={entry.item.isDownloaded ? COLORS.success : COLORS.slate600}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 10 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.slate900 },
  tabRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 18, marginBottom: 14 },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: COLORS.slate900, borderColor: COLORS.slate900 },
  tabText: { fontSize: 12, fontWeight: '700', color: COLORS.slate600 },
  tabTextActive: { color: COLORS.white },
  listContent: { paddingHorizontal: 18, paddingBottom: 24, gap: 12 },
  emptyText: { textAlign: 'center', color: COLORS.slate600, marginTop: 40, fontWeight: '600' },
  shelfCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  cover: { width: 68, height: 96, borderRadius: 10, backgroundColor: COLORS.slate100 },
  shelfTag: { fontSize: 10, fontWeight: '800', color: COLORS.primary },
  bookTitle: { fontSize: 14, fontWeight: '800', color: COLORS.slate900, marginTop: 2 },
  bookAuthor: { fontSize: 12, color: COLORS.slate600, marginTop: 2 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  readBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  readBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  downloadBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: COLORS.slate100,
  },
  loanCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  loanHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  loanTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: COLORS.slate900 },
  statusBadge: { fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  loanMeta: { fontSize: 12, color: COLORS.slate600, marginTop: 6 },
  loanActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  actionOutline: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 9,
  },
  actionOutlineText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  actionSolid: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.slate900,
    borderRadius: 10,
    paddingVertical: 9,
  },
  actionSolidText: { fontSize: 12, fontWeight: '700', color: COLORS.white },
});
