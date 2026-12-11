import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMobileApp } from '../context/MobileAppContext';
import { COLORS } from '../theme';

interface LibrarianDeskScreenProps {
  navigation: any;
}

export const LibrarianDeskScreen: React.FC<LibrarianDeskScreenProps> = ({ navigation }) => {
  const {
    books,
    borrowRecords,
    members,
    borrowBook,
    returnBorrowRecord,
    renewBorrowRecord,
  } = useMobileApp();

  const [selectedBookId, setSelectedBookId] = useState(books[0]?.id || '');
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id || '');
  const [filter, setFilter] = useState<'active' | 'overdue' | 'all'>('active');

  const filteredRecords = borrowRecords.filter((r) => {
    if (filter === 'active') return r.status === 'active' || r.status === 'overdue';
    if (filter === 'overdue') return r.status === 'overdue';
    return true;
  });

  const handleQuickIssue = async () => {
    const member = members.find((m) => m.id === selectedMemberId);
    const res = await borrowBook(selectedBookId, member);
    Alert.alert(res.ok ? 'Book Issued' : 'Issue Failed', res.message);
  };

  const handleReturn = async (id: string) => {
    const res = await returnBorrowRecord(id);
    Alert.alert(res.ok ? 'Book Returned' : 'Error', res.message);
  };

  const handleRenew = async (id: string) => {
    const res = await renewBorrowRecord(id);
    Alert.alert(res.ok ? 'Renewed' : 'Cannot Renew', res.message);
  };

  const activeCount = borrowRecords.filter((r) => r.status === 'active').length;
  const overdueCount = borrowRecords.filter((r) => r.status === 'overdue').length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Circulation Desk</Text>
          <Text style={styles.subtitle}>Issue, return, and manage active member loans</Text>
        </View>
        <TouchableOpacity
          style={styles.scanBtn}
          onPress={() => navigation.navigate('Scanner')}
        >
          <Ionicons name="qr-code-outline" size={18} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.kpiRow}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiNum}>{activeCount}</Text>
          <Text style={styles.kpiLabel}>Active</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={[styles.kpiNum, { color: COLORS.danger }]}>{overdueCount}</Text>
          <Text style={styles.kpiLabel}>Overdue</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiNum}>{members.length}</Text>
          <Text style={styles.kpiLabel}>Members</Text>
        </View>
      </View>

      {/* Quick Issue Panel */}
      <View style={styles.issueCard}>
        <Text style={styles.issueTitle}>Quick Issue Loan</Text>
        <View style={styles.selectorRow}>
          {members.map((m) => {
            const active = m.id === selectedMemberId;
            return (
              <TouchableOpacity
                key={m.id}
                style={[styles.miniPill, active && styles.miniPillActive]}
                onPress={() => setSelectedMemberId(m.id)}
              >
                <Text style={[styles.miniPillText, active && styles.miniPillTextActive]}>
                  {m.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={styles.selectorRow}>
          {books.slice(0, 3).map((b) => {
            const active = b.id === selectedBookId;
            return (
              <TouchableOpacity
                key={b.id}
                style={[styles.miniPill, active && styles.miniPillActive]}
                onPress={() => setSelectedBookId(b.id)}
              >
                <Text
                  numberOfLines={1}
                  style={[styles.miniPillText, active && styles.miniPillTextActive]}
                >
                  {b.title.slice(0, 18)}...
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <TouchableOpacity style={styles.issueBtn} onPress={handleQuickIssue}>
          <Ionicons name="checkmark-circle-outline" size={17} color={COLORS.white} />
          <Text style={styles.issueBtnText}>Issue 14-Day Loan</Text>
        </TouchableOpacity>
      </View>

      {/* Filter pills */}
      <View style={styles.filterRow}>
        {(['active', 'overdue', 'all'] as const).map((f) => {
          const active = filter === f;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.filterPill, active && styles.filterPillActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {f.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filteredRecords}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isOverdue = item.status === 'overdue';
          const isReturned = item.status === 'returned';
          return (
            <View style={styles.recordCard}>
              <View style={styles.recordTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recordBook}>{item.bookTitle}</Text>
                  <Text style={styles.recordMember}>
                    {item.userName} ({item.userEmail})
                  </Text>
                  <Text style={styles.recordDue}>
                    Due: {new Date(item.dueDate).toLocaleDateString()}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.badge,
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
              {!isReturned && (
                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={styles.returnBtn}
                    onPress={() => handleReturn(item.id)}
                  >
                    <Text style={styles.returnBtnText}>Check In / Return</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.renewBtn}
                    onPress={() => handleRenew(item.id)}
                  >
                    <Text style={styles.renewBtnText}>Renew</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 10,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.slate900 },
  subtitle: { fontSize: 12, color: COLORS.slate600, marginTop: 2 },
  scanBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.slate900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 18, marginBottom: 12 },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  kpiNum: { fontSize: 18, fontWeight: '800', color: COLORS.slate900 },
  kpiLabel: { fontSize: 11, fontWeight: '600', color: COLORS.slate600 },
  issueCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 18,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    marginBottom: 12,
  },
  issueTitle: { fontSize: 14, fontWeight: '800', color: COLORS.slate900, marginBottom: 8 },
  selectorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  miniPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.slate100,
  },
  miniPillActive: { backgroundColor: COLORS.slate900 },
  miniPillText: { fontSize: 11, fontWeight: '700', color: COLORS.slate600 },
  miniPillTextActive: { color: COLORS.white },
  issueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 10,
    marginTop: 4,
  },
  issueBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 18, marginBottom: 10 },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  filterPillActive: { backgroundColor: COLORS.slate900, borderColor: COLORS.slate900 },
  filterText: { fontSize: 11, fontWeight: '700', color: COLORS.slate600 },
  filterTextActive: { color: COLORS.white },
  listContent: { paddingHorizontal: 18, paddingBottom: 24, gap: 10 },
  recordCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  recordTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  recordBook: { fontSize: 14, fontWeight: '800', color: COLORS.slate900 },
  recordMember: { fontSize: 12, color: COLORS.slate600, marginTop: 2 },
  recordDue: { fontSize: 11, color: COLORS.slate600, marginTop: 4, fontWeight: '600' },
  badge: { fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, alignSelf: 'flex-start' },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  returnBtn: {
    flex: 1,
    backgroundColor: COLORS.slate900,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  returnBtnText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  renewBtn: {
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.primary,
    justifyContent: 'center',
  },
  renewBtnText: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
});
