import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { useMobileApp } from '../context/MobileAppContext';
import { bookStudyRoomApi, paySandboxFineApi } from '../services/api';
import { sendDueReminderNotification } from '../services/notifications';
import { UserRole } from '../types';
import { COLORS } from '../theme';

export const ProfileScreen: React.FC = () => {
  const {
    currentUser,
    apiUrl,
    serverReachable,
    databaseConnected,
    updateServerUrl,
    syncWithServer,
    switchRole,
    logout,
  } = useMobileApp();

  const [serverInput, setServerInput] = useState(apiUrl);

  const handleBookRoom = async () => {
    try {
      const rec = await bookStudyRoomApi(currentUser?.name || 'Student', currentUser?.membershipId || '');
      Alert.alert(
        rec ? 'Room Reserved' : 'Offline',
        rec
          ? `Scan QR ${rec.roomCode} within 15 minutes or the booking auto-cancels.`
          : 'Could not reach server.'
      );
    } catch {
      Alert.alert('Offline', 'Could not reach server.');
    }
  };

  const handlePayFine = async () => {
    const receipt = await paySandboxFineApi({
      gateway: 'Stripe Test Mode',
      memberName: currentUser?.name || 'Student',
      memberId: currentUser?.membershipId || '',
      amount: 2.0,
      cardNumber: '4242424242424242',
      reason: 'Overdue Circulation Penalty',
    });
    Alert.alert(
      'Payment Successful',
      `Receipt ${receipt.receiptNumber}\n${receipt.gateway}\nTxn ${receipt.transactionId}\n$${Number(receipt.amount).toFixed(2)} • card •••• ${receipt.cardLast4}`
    );
  };

  const handleTestNotification = async () => {
    const ok = await sendDueReminderNotification(
      'Designing Data-Intensive Applications',
      new Date(Date.now() + 3 * 86400000).toISOString()
    );
    Alert.alert(
      ok ? 'Notification Scheduled' : 'Preview Mode',
      ok
        ? 'Check your phone notification shade in 3 seconds.'
        : 'Push/local notifications trigger on physical devices running Expo Go.'
    );
  };

  const handleSaveUrl = async () => {
    const res = await updateServerUrl(serverInput);
    Alert.alert(
      res.reachable ? 'Connected' : 'Offline Fallback',
      res.reachable
        ? res.databaseConnected
          ? 'Synced with SmartLibrary API and PostgreSQL.'
          : 'Reached Express server (PostgreSQL offline, using local synced catalog).'
        : 'Server unreachable. Continuing in offline catalog mode.'
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Library Pass & Settings</Text>

        {/* Digital Library Card */}
        <View style={styles.idCard}>
          <View style={styles.idTop}>
            <Image
              source={{ uri: currentUser?.avatar }}
              style={styles.avatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardRole}>
                {(currentUser?.role || 'student').toUpperCase()} PASS
              </Text>
              <Text style={styles.cardName}>{currentUser?.name}</Text>
              <Text style={styles.cardDept}>{currentUser?.department}</Text>
            </View>
          </View>
          <View style={styles.barcodeBox}>
            <QRCode
              value={`SLM-MEM:${currentUser?.membershipId}:${currentUser?.email}`}
              size={84}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.memId}>{currentUser?.membershipId}</Text>
              <Text style={styles.barcodeText}>
                Card Barcode: {currentUser?.barcode || 'BC-MEM-1001'}
              </Text>
              <Text style={styles.barcodeText}>Scan at Librarian desk</Text>
            </View>
          </View>
        </View>

        {/* Study Room + Sandbox Fine Payment */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Smart Campus</Text>
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.outlineBtn} onPress={handleBookRoom}>
              <Text style={styles.outlineBtnText}>Book Study Room</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.solidBtn} onPress={handlePayFine}>
              <Text style={styles.solidBtnText}>Pay Fine (Sandbox)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Role Switcher */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Switch Portal Role</Text>
          <View style={styles.roleRow}>
            {(['student', 'librarian', 'admin'] as UserRole[]).map((role) => {
              const active = currentUser?.role === role;
              return (
                <TouchableOpacity
                  key={role}
                  style={[styles.rolePill, active && styles.rolePillActive]}
                  onPress={() => switchRole(role)}
                >
                  <Text style={[styles.roleText, active && styles.roleTextActive]}>
                    {role.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Server Sync */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Backend Server Sync</Text>
          <Text style={styles.statusInfo}>
            Status:{' '}
            {serverReachable
              ? databaseConnected
                ? 'Express + PostgreSQL Online'
                : 'Express Online (DB Offline)'
              : 'Offline Local Mode'}
          </Text>
          <TextInput
            style={styles.input}
            value={serverInput}
            onChangeText={setServerInput}
            autoCapitalize="none"
          />
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.outlineBtn} onPress={handleSaveUrl}>
              <Text style={styles.outlineBtnText}>Save & Test</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.solidBtn} onPress={syncWithServer}>
              <Text style={styles.solidBtnText}>Sync Now</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Notifications */}
        <TouchableOpacity style={styles.actionRowBtn} onPress={handleTestNotification}>
          <Ionicons name="notifications-outline" size={20} color={COLORS.primary} />
          <Text style={styles.actionRowText}>Send Test Due-Date Notification</Text>
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 18, paddingBottom: 36 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.slate900, marginBottom: 14 },
  idCard: {
    backgroundColor: COLORS.slate900,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  idTop: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  avatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: COLORS.slate800 },
  cardRole: { fontSize: 10, fontWeight: '800', color: '#A5B4FC', letterSpacing: 1 },
  cardName: { fontSize: 18, fontWeight: '800', color: COLORS.white, marginTop: 2 },
  cardDept: { fontSize: 12, color: '#CBD5E1', marginTop: 2 },
  barcodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
  },
  memId: { fontSize: 13, fontWeight: '800', color: COLORS.slate900 },
  barcodeText: { fontSize: 11, color: COLORS.slate600, marginTop: 2 },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.slate900, marginBottom: 10 },
  roleRow: { flexDirection: 'row', gap: 8 },
  rolePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.slate100,
    alignItems: 'center',
  },
  rolePillActive: { backgroundColor: COLORS.primary },
  roleText: { fontSize: 11, fontWeight: '800', color: COLORS.slate600 },
  roleTextActive: { color: COLORS.white },
  statusInfo: { fontSize: 12, color: COLORS.slate600, marginBottom: 10, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: COLORS.slate200,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.slate900,
    marginBottom: 10,
  },
  btnRow: { flexDirection: 'row', gap: 8 },
  outlineBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  outlineBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  solidBtn: {
    flex: 1,
    backgroundColor: COLORS.slate900,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  solidBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  actionRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 14,
    paddingVertical: 14,
    marginBottom: 12,
  },
  actionRowText: { color: COLORS.primary, fontWeight: '800', fontSize: 14 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerLight,
    borderRadius: 14,
    paddingVertical: 14,
  },
  logoutText: { color: COLORS.danger, fontWeight: '800', fontSize: 14 },
});
