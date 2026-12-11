import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMobileApp } from '../context/MobileAppContext';
import { UserRole } from '../types';
import { COLORS } from '../theme';

type PortalType = 'admin' | 'librarian' | 'student';

const PORTAL_META: Record<
  PortalType,
  {
    badgeLeft: string;
    badgeRight: string;
    title: string;
    description: string;
    tagline: string;
    demoUser: string;
    image: string;
    defaultEmail: string;
    defaultPassword: string;
    idLabel: string;
    btnLabel: string;
  }
> = {
  admin: {
    badgeLeft: 'IT SECURITY & GOVERNANCE',
    badgeRight: 'ADMIN PORTAL',
    title: 'Administrator & IT Portal',
    description:
      'High-security gateway for digital library directors, user governance, and platform telemetry.',
    tagline: 'Enterprise governance, live analytics & security.',
    demoUser: 'Dr. Marcus Vance (Operations Lead)',
    image:
      'https://images.unsplash.com/photo-1507842229451-7f01be803059?auto=format&fit=crop&w=1200&q=80',
    defaultEmail: 'admin.marcus@smartlibrary.org',
    defaultPassword: 'rootAdminPass2026!',
    idLabel: 'Administrator Username or Email',
    btnLabel: 'Login to Admin Portal',
  },
  librarian: {
    badgeLeft: 'STAFF CIRCULATION CONSOLE',
    badgeRight: 'LIBRARIAN PORTAL',
    title: 'Librarian & Staff Portal',
    description:
      'Authorized workspace for circulation desk staff, cataloging specialists, and acquisitions.',
    tagline: 'Precision curation, real-time inventory & circulation.',
    demoUser: 'Elena Vance (Circulation Desk)',
    image:
      'https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=1200&q=80',
    defaultEmail: 'elena.vance@library.edu',
    defaultPassword: 'staffPass2026!',
    idLabel: 'Staff Email or Employee ID',
    btnLabel: 'Login to Librarian Portal',
  },
  student: {
    badgeLeft: 'SMARTLIBRARY AI',
    badgeRight: 'PUBLIC PORTAL',
    title: 'Sign in to your account',
    description:
      'Enter your credentials to access your digital books, bookmarks, and study goals.',
    tagline: 'Infinite knowledge, accelerated with AI comprehension.',
    demoUser: 'Alex Morgan (Computer Science)',
    image:
      'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80',
    defaultEmail: 'alex.morgan@university.edu',
    defaultPassword: 'studentPass2026!',
    idLabel: 'Email or University Username',
    btnLabel: 'Login to Student Portal',
  },
};

export const LoginScreen: React.FC = () => {
  const {
    loginWithEmail,
    quickDemoLogin,
    apiUrl,
    serverReachable,
    databaseConnected,
    updateServerUrl,
  } = useMobileApp();

  const [selectedPortal, setSelectedPortal] = useState<PortalType>('admin');
  const [identifier, setIdentifier] = useState(PORTAL_META.admin.defaultEmail);
  const [password, setPassword] = useState(PORTAL_META.admin.defaultPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Server URL config
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [serverInput, setServerInput] = useState(apiUrl);
  const [checkingServer, setCheckingServer] = useState(false);

  // Forgot password modal
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const meta = PORTAL_META[selectedPortal];

  const handlePortalSwitch = (next: PortalType) => {
    setSelectedPortal(next);
    setIdentifier(PORTAL_META[next].defaultEmail);
    setPassword(PORTAL_META[next].defaultPassword);
  };

  const handleSubmit = async () => {
    if (!identifier.trim()) {
      Alert.alert('Required Field', 'Please enter your username or email.');
      return;
    }
    setSubmitting(true);
    await loginWithEmail(identifier, selectedPortal as UserRole);
    setSubmitting(false);
  };

  const handleGoogleSSO = async () => {
    setSubmitting(true);
    await loginWithEmail('scholar.google@smartlibrary.edu', selectedPortal as UserRole);
    setSubmitting(false);
  };

  const handleTestServer = async () => {
    setCheckingServer(true);
    const result = await updateServerUrl(serverInput);
    setCheckingServer(false);
    Alert.alert(
      result.reachable ? 'Server Connected' : 'Server Unreachable',
      result.reachable
        ? result.databaseConnected
          ? 'Connected to Express backend & PostgreSQL database.'
          : 'Express backend reached (using offline synced catalog while PostgreSQL is unreachable).'
        : 'Could not reach Express backend. Offline synced mode remains active.'
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          {/* Top Portal Route Switcher (matches /login/admin, /login/librarian, /login/student) */}
          <View style={styles.routeSwitcher}>
            {(['admin', 'librarian', 'student'] as PortalType[]).map((portal) => {
              const active = selectedPortal === portal;
              return (
                <TouchableOpacity
                  key={portal}
                  onPress={() => handlePortalSwitch(portal)}
                  style={[styles.routePill, active && styles.routePillActive]}
                >
                  <Ionicons
                    name={
                      portal === 'admin'
                        ? 'shield-checkmark'
                        : portal === 'librarian'
                        ? 'library'
                        : 'school'
                    }
                    size={14}
                    color={active ? COLORS.white : COLORS.black}
                  />
                  <Text style={[styles.routePillText, active && styles.routePillTextActive]}>
                    /login/{portal}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* MAIN FORM CARD (Matching AuthPages.tsx Right Panel - Priority on Mobile) */}
          <View style={styles.formCard}>
            {/* Header */}
            <View style={styles.formHeader}>
              <View style={styles.brandRow}>
                <View style={styles.brandLeft}>
                  <View style={styles.blackLogoBox}>
                    <Ionicons name="book" size={20} color={COLORS.white} />
                  </View>
                  <View>
                    <Text style={styles.brandTitle}>SmartLibrary</Text>
                    <Text style={styles.brandSub}>ACADEMIC KNOWLEDGE HUB</Text>
                  </View>
                </View>
                <View style={styles.portalBlackBadge}>
                  <Text style={styles.portalBlackBadgeText}>
                    {selectedPortal === 'student' ? 'READER PORTAL' : `${selectedPortal.toUpperCase()} PORTAL`}
                  </Text>
                </View>
              </View>

              <Text style={styles.portalHeading}>{meta.title}</Text>
              <Text style={styles.portalDesc}>{meta.description}</Text>
            </View>

            {/* Google Workspace Button (Student & Librarian only, matching web AuthPages.tsx) */}
            {selectedPortal !== 'admin' && (
              <View style={styles.googleBlock}>
                <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleSSO}>
                  <Ionicons name="logo-google" size={16} color="#4285F4" />
                  <Text style={styles.googleBtnText}>Sign in with Google Workspace</Text>
                </TouchableOpacity>
                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <Text style={styles.orText}>OR SIGN IN WITH EMAIL / USERNAME</Text>
                  <View style={styles.orLine} />
                </View>
              </View>
            )}

            {/* Identifier Field */}
            <Text style={styles.fieldLabel}>{meta.idLabel}</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={16} color={COLORS.slate600} />
              <TextInput
                style={styles.input}
                value={identifier}
                onChangeText={setIdentifier}
                placeholder="admin.marcus@smartlibrary.org"
                placeholderTextColor={COLORS.slate400}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {/* Password Field */}
            <View style={styles.passwordLabelRow}>
              <Text style={styles.fieldLabel}>Password</Text>
              <TouchableOpacity
                onPress={() => {
                  setForgotEmail(identifier);
                  setForgotModalVisible(true);
                }}
              >
                <Text style={styles.forgotLink}>Forgot password?</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={16} color={COLORS.slate600} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={COLORS.slate400}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={COLORS.slate600}
                />
              </TouchableOpacity>
            </View>

            {/* Remember me */}
            <TouchableOpacity
              style={styles.rememberRow}
              onPress={() => setRememberMe((v) => !v)}
            >
              <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                {rememberMe && <Ionicons name="checkmark" size={13} color={COLORS.white} />}
              </View>
              <Text style={styles.rememberText}>
                {selectedPortal === 'admin'
                  ? 'Keep administrator session signed in'
                  : selectedPortal === 'librarian'
                  ? 'Remember staff session on this terminal'
                  : 'Keep me signed in on this device'}
              </Text>
            </TouchableOpacity>

            {/* Primary Black Submit Button */}
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.submitBtnText}>{meta.btnLabel}</Text>
                  <Ionicons name="arrow-forward" size={17} color={COLORS.white} />
                </>
              )}
            </TouchableOpacity>

            {/* Footer / Backend Config toggle */}
            <View style={styles.formFooter}>
              <View style={styles.serverStatusRow}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: serverReachable
                        ? databaseConnected
                          ? COLORS.success
                          : COLORS.warning
                        : COLORS.slate400,
                    },
                  ]}
                />
                <Text style={styles.serverStatusText}>
                  {serverReachable
                    ? databaseConnected
                      ? 'Backend & DB Online'
                      : 'Backend Online (Offline Catalog)'
                    : 'Offline Catalog Active'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowServerConfig((v) => !v)}>
                <Text style={styles.configLink}>
                  {showServerConfig ? 'Hide API URL' : 'Server API'}
                </Text>
              </TouchableOpacity>
            </View>

            {showServerConfig && (
              <View style={styles.serverConfigBox}>
                <Text style={styles.fieldLabel}>Express API Server URL</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="server-outline" size={15} color={COLORS.slate600} />
                  <TextInput
                    style={styles.input}
                    value={serverInput}
                    onChangeText={setServerInput}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                <TouchableOpacity
                  style={styles.testServerBtn}
                  onPress={handleTestServer}
                  disabled={checkingServer}
                >
                  {checkingServer ? (
                    <ActivityIndicator size="small" color={COLORS.black} />
                  ) : (
                    <Text style={styles.testServerText}>Save & Test Connection</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* DARK SIDE PANEL CARD (Matching AuthPages.tsx Left Hero & Telemetry Panel) */}
          <ImageBackground
            source={{ uri: meta.image }}
            style={styles.heroCard}
            imageStyle={{ borderRadius: 22 }}
          >
            <View style={styles.heroOverlay}>
              <View style={styles.heroTopBadges}>
                <View style={styles.heroLeftBadge}>
                  <Ionicons name="book-outline" size={12} color={COLORS.white} />
                  <Text style={styles.heroLeftBadgeText}>{meta.badgeLeft}</Text>
                </View>
                <View style={styles.heroRightBadge}>
                  <Text style={styles.heroRightBadgeText}>{meta.badgeRight}</Text>
                </View>
              </View>

              <Text style={styles.heroHeadline}>
                Next-Gen Digital Research & Scholarly Reading.
              </Text>
              <Text style={styles.heroSub}>
                Empowering students, librarians, and researchers with AI-augmented discovery, 24/7 digital archives, and real-time circulation telemetry.
              </Text>

              <View style={styles.taglineBox}>
                <Ionicons name="sparkles" size={15} color={COLORS.white} />
                <Text style={styles.taglineText}>{meta.tagline}</Text>
              </View>

              <Text style={styles.telemetryHeading}>PLATFORM TELEMETRY & METRICS</Text>
              <View style={styles.telemetryGrid}>
                <View style={styles.telemetryTile}>
                  <Text style={styles.telemetryNum}>50,000+</Text>
                  <Text style={styles.telemetryLabel}>Digital Books & Papers</Text>
                </View>
                <View style={styles.telemetryTile}>
                  <Text style={styles.telemetryNum}>18,500+</Text>
                  <Text style={styles.telemetryLabel}>Active Researchers</Text>
                </View>
                <View style={styles.telemetryTile}>
                  <Text style={styles.telemetryNum}>99.9%</Text>
                  <Text style={styles.telemetryLabel}>Cloud Library Uptime</Text>
                </View>
                <View style={styles.telemetryTile}>
                  <Text style={styles.telemetryNum}>4.9 / 5.0</Text>
                  <Text style={styles.telemetryLabel}>Scholar Satisfaction</Text>
                </View>
              </View>

              <Text style={styles.simLabel}>SIMULATION TEST ACCOUNT</Text>
              <TouchableOpacity
                style={styles.quickSignInBtn}
                onPress={() => quickDemoLogin(selectedPortal as UserRole)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.quickSignInTitle}>⚡ Instant One-Click Sign In</Text>
                  <Text style={styles.quickSignInSub} numberOfLines={1}>
                    {meta.demoUser}
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={17} color={COLORS.black} />
              </TouchableOpacity>
            </View>
          </ImageBackground>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Forgot Password Modal */}
      <Modal
        visible={forgotModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setForgotModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Reset Portal Password</Text>
            <Text style={styles.modalSub}>
              Enter your registered email to receive recovery instructions.
            </Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={16} color={COLORS.slate600} />
              <TextInput
                style={styles.input}
                value={forgotEmail}
                onChangeText={setForgotEmail}
                autoCapitalize="none"
              />
            </View>
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.testServerBtn}
                onPress={() => setForgotModalVisible(false)}
              >
                <Text style={styles.testServerText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitBtn, { flex: 1, marginTop: 0 }]}
                onPress={() => {
                  setForgotModalVisible(false);
                  Alert.alert(
                    'Recovery Link Sent',
                    `Password reset instructions dispatched to ${forgotEmail || 'your email'}.`
                  );
                }}
              >
                <Text style={styles.submitBtnText}>Send Reset Link</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 16, paddingBottom: 36, gap: 16 },
  routeSwitcher: { flexDirection: 'row', gap: 8 },
  routePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.black,
    backgroundColor: COLORS.white,
  },
  routePillActive: { backgroundColor: COLORS.black },
  routePillText: { fontSize: 11, fontWeight: '800', color: COLORS.black },
  routePillTextActive: { color: COLORS.white },

  formCard: {
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 24,
    padding: 18,
    backgroundColor: COLORS.white,
  },
  formHeader: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.black,
    paddingBottom: 14,
    marginBottom: 16,
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  brandLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  blackLogoBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: { fontSize: 17, fontWeight: '900', color: COLORS.black },
  brandSub: { fontSize: 9, fontWeight: '800', color: COLORS.slate600, letterSpacing: 0.8 },
  portalBlackBadge: {
    backgroundColor: COLORS.black,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  portalBlackBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: '900' },
  portalHeading: { fontSize: 21, fontWeight: '900', color: COLORS.black },
  portalDesc: { fontSize: 12, fontWeight: '600', color: COLORS.slate600, marginTop: 4, lineHeight: 17 },

  googleBlock: { marginBottom: 14 },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 12,
    paddingVertical: 11,
    backgroundColor: COLORS.white,
  },
  googleBtnText: { fontSize: 13, fontWeight: '800', color: COLORS.black },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  orLine: { flex: 1, height: 1, backgroundColor: '#CBD5E1' },
  orText: { fontSize: 9, fontWeight: '800', color: COLORS.slate600 },

  fieldLabel: { fontSize: 12, fontWeight: '800', color: COLORS.black, marginBottom: 6 },
  passwordLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  forgotLink: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.slate800,
    textDecorationLine: 'underline',
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 11 : 6,
    backgroundColor: COLORS.white,
    marginBottom: 12,
  },
  input: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.black },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: COLORS.black,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  checkboxChecked: { backgroundColor: COLORS.black },
  rememberText: { fontSize: 12, fontWeight: '700', color: COLORS.slate800 },

  submitBtn: {
    backgroundColor: COLORS.black,
    borderRadius: 13,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitBtnText: { color: COLORS.white, fontSize: 14, fontWeight: '900' },

  formFooter: {
    borderTopWidth: 2,
    borderTopColor: COLORS.black,
    marginTop: 16,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serverStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  serverStatusText: { fontSize: 11, fontWeight: '700', color: COLORS.slate800 },
  configLink: { fontSize: 11, fontWeight: '800', color: COLORS.black, textDecorationLine: 'underline' },
  serverConfigBox: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  testServerBtn: {
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 11,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  testServerText: { fontSize: 12, fontWeight: '800', color: COLORS.black },

  heroCard: {
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.black,
    overflow: 'hidden',
  },
  heroOverlay: {
    backgroundColor: 'rgba(10, 10, 12, 0.80)',
    padding: 18,
  },
  heroTopBadges: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  heroLeftBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  heroLeftBadgeText: { color: COLORS.white, fontSize: 9, fontWeight: '900' },
  heroRightBadge: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  heroRightBadgeText: { color: COLORS.black, fontSize: 9, fontWeight: '900' },
  heroHeadline: { color: COLORS.white, fontSize: 22, fontWeight: '900', lineHeight: 27 },
  heroSub: { color: '#E2E8F0', fontSize: 12, fontWeight: '500', marginTop: 8, lineHeight: 17 },
  taglineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 14,
    padding: 11,
    marginTop: 12,
  },
  taglineText: { color: COLORS.white, fontSize: 12, fontWeight: '700', flex: 1 },
  telemetryHeading: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 16,
    marginBottom: 8,
  },
  telemetryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  telemetryTile: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 14,
    padding: 10,
  },
  telemetryNum: { color: COLORS.white, fontSize: 16, fontWeight: '900' },
  telemetryLabel: { color: '#CBD5E1', fontSize: 10, fontWeight: '700', marginTop: 2 },
  simLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 16,
    marginBottom: 8,
  },
  quickSignInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
  },
  quickSignInTitle: { fontSize: 12, fontWeight: '900', color: COLORS.black },
  quickSignInSub: { fontSize: 11, fontWeight: '600', color: COLORS.slate600, marginTop: 1 },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.black,
    padding: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: '900', color: COLORS.black },
  modalSub: { fontSize: 12, fontWeight: '600', color: COLORS.slate600, marginTop: 4, marginBottom: 14 },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 4 },
});
