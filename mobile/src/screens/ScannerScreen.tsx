import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useMobileApp } from '../context/MobileAppContext';
import { checkInStudyRoomApi, lookupIsbnApi } from '../services/api';
import { COLORS } from '../theme';

interface ScannerScreenProps {
  navigation: any;
}

export const ScannerScreen: React.FC<ScannerScreenProps> = ({ navigation }) => {
  const {
    currentUser,
    findBookByQueryOrIsbn,
    findMemberByBarcodeOrEmail,
    borrowBook,
    addBook,
    members,
  } = useMobileApp();

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);

  const handleResolvedCode = (rawCode: string) => {
    const code = rawCode.trim();
    if (!code) return;
    setLastScannedCode(code);

    if (code.toUpperCase().startsWith('SLM-ROOM')) {
      checkInStudyRoomApi(code)
        .then((r) =>
          Alert.alert(
            r.ok ? 'Seat Confirmed' : 'Check-In Notice',
            r.ok ? `Checked into ${r.data.booking.roomName}.` : r.data.error || 'Booking not found.'
          )
        )
        .catch(() => Alert.alert('Offline', 'Could not reach server for room check-in.'));
      return;
    }

    const book = findBookByQueryOrIsbn(code);
    if (book) {
      if (currentUser?.role === 'librarian') {
        Alert.alert(
          'Book Found',
          `${book.title} (${book.availableCopies}/${book.totalCopies} available)`,
          [
            {
              text: 'View Book',
              onPress: () => navigation.navigate('BookDetails', { bookId: book.id }),
            },
            {
              text: 'Quick Issue to Alex Morgan',
              onPress: async () => {
                const res = await borrowBook(book.id, members[0]);
                Alert.alert(res.ok ? 'Issued' : 'Failed', res.message);
              },
            },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
      } else {
        navigation.navigate('BookDetails', { bookId: book.id });
      }
      return;
    }

    const member = findMemberByBarcodeOrEmail(code);
    if (member) {
      Alert.alert(
        'Member Verified',
        `${member.name} (${member.membershipId})\nActive Loans: ${member.activeLoansCount}/${member.maxLoanLimit}`
      );
      return;
    }

    const digits = code.replace(/[^0-9Xx]/g, '');
    if (digits.length === 10 || digits.length === 13) {
      lookupIsbnApi(digits).then((info) => {
        if (!info) {
          Alert.alert('Not Found', `No book metadata found for ISBN ${digits}.`);
          return;
        }
        const canAdd = currentUser?.role === 'librarian' || currentUser?.role === 'admin';
        Alert.alert(
          'Live ISBN Match',
          `${info.title}\nby ${info.author}\n${info.publisher} (${info.publishYear}) • ${info.pages} pages\nSource: ${info.source}`,
          canAdd
            ? [
                {
                  text: 'Add to Catalog',
                  onPress: async () => {
                    await addBook({
                      title: info.title,
                      author: info.author,
                      isbn: info.isbn,
                      publisher: info.publisher,
                      publishYear: info.publishYear,
                      pages: info.pages,
                      category: info.category,
                      coverUrl: info.coverUrl,
                      description: info.description,
                      rating: 4.5,
                      reviewCount: 0,
                      isAvailable: true,
                      availableCopies: 3,
                      totalCopies: 3,
                      format: 'physical',
                      tags: [info.category],
                      locationShelf: 'Main Stack A-1',
                    });
                    Alert.alert('Added', `"${info.title}" is now in the catalog.`);
                  },
                },
                { text: 'Close', style: 'cancel' },
              ]
            : [{ text: 'OK' }]
        );
      });
      return;
    }

    Alert.alert('Not Found', `No matching book ISBN or member card found for "${code}".`);
  };

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    setCameraActive(false);
    handleResolvedCode(data);
  };

  const openCamera = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert(
          'Camera Permission Needed',
          'Enable camera access in Settings or use manual ISBN lookup below.'
        );
        return;
      }
    }
    setScanned(false);
    setCameraActive(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>ISBN & QR Scanner</Text>
        <Text style={styles.subtitle}>
          Scan book ISBN barcodes or member QR cards for instant lookup & checkout.
        </Text>

        {cameraActive ? (
          <View style={styles.cameraBox}>
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'qr', 'code128', 'code39'],
              }}
              onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            />
            <View style={styles.cameraOverlay}>
              <View style={styles.scanFrame} />
              <TouchableOpacity
                style={styles.closeCamBtn}
                onPress={() => setCameraActive(false)}
              >
                <Text style={styles.closeCamText}>Stop Camera</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.promptCard}>
            <View style={styles.iconCircle}>
              <Ionicons name="barcode-outline" size={34} color={COLORS.primary} />
            </View>
            <Text style={styles.promptTitle}>Ready to Scan</Text>
            <Text style={styles.promptDesc}>
              Point your camera at a book ISBN barcode or student library card QR code.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={openCamera}>
              <Ionicons name="camera-outline" size={18} color={COLORS.white} />
              <Text style={styles.primaryBtnText}>Launch Camera Scanner</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.manualCard}>
          <Text style={styles.sectionLabel}>Manual ISBN / Member Barcode Lookup</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="e.g. 978-1449373320 or BC-MEM-1001"
              value={manualCode}
              onChangeText={setManualCode}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.lookupBtn}
              onPress={() => handleResolvedCode(manualCode)}
            >
              <Text style={styles.lookupBtnText}>Lookup</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sampleHint}>Quick Test Codes:</Text>
          <View style={styles.sampleRow}>
            {[
              { label: 'DDIA ISBN', code: '978-1449373320' },
              { label: 'Clean Code ISBN', code: '978-0132350884' },
              { label: 'Unknown ISBN (Live Fetch)', code: '9780596517748' },
              { label: 'Student Card', code: 'BC-MEM-1001' },
              { label: 'Room QR', code: 'SLM-ROOM-3B' },
            ].map((sample) => (
              <TouchableOpacity
                key={sample.code}
                style={styles.sampleChip}
                onPress={() => {
                  setManualCode(sample.code);
                  handleResolvedCode(sample.code);
                }}
              >
                <Text style={styles.sampleChipText}>{sample.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {lastScannedCode && (
            <Text style={styles.lastScan}>Last scanned: {lastScannedCode}</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 18, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.slate900 },
  subtitle: { fontSize: 13, color: COLORS.slate600, marginTop: 4, marginBottom: 18 },
  cameraBox: {
    height: 310,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
    marginBottom: 18,
  },
  camera: { flex: 1 },
  cameraOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 22,
  },
  scanFrame: {
    width: 220,
    height: 140,
    borderWidth: 2,
    borderColor: COLORS.white,
    borderRadius: 16,
    marginTop: 40,
  },
  closeCamBtn: {
    backgroundColor: 'rgba(15,23,42,0.85)',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
  },
  closeCamText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  promptCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.slate200,
    marginBottom: 18,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  promptTitle: { fontSize: 17, fontWeight: '800', color: COLORS.slate900 },
  promptDesc: {
    fontSize: 13,
    color: COLORS.slate600,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.slate900,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 14,
  },
  primaryBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
  manualCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  sectionLabel: { fontSize: 13, fontWeight: '800', color: COLORS.slate900, marginBottom: 10 },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.slate900,
  },
  lookupBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  lookupBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  sampleHint: { fontSize: 11, fontWeight: '700', color: COLORS.slate600, marginTop: 14, marginBottom: 8 },
  sampleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sampleChip: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  sampleChipText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  lastScan: { fontSize: 12, color: COLORS.slate600, marginTop: 12, fontWeight: '600' },
});
