import React, { useMemo, useState } from 'react';
import {
  FlatList,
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
import { useMobileApp } from '../context/MobileAppContext';
import { COLORS } from '../theme';

interface CatalogScreenProps {
  navigation: any;
}

export const CatalogScreen: React.FC<CatalogScreenProps> = ({ navigation }) => {
  const { books } = useMobileApp();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [availableOnly, setAvailableOnly] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    books.forEach((b) => {
      if (b.category) set.add(b.category);
    });
    return Array.from(set);
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((b) => {
      if (selectedCategory !== 'All' && b.category !== selectedCategory) return false;
      if (availableOnly && b.availableCopies <= 0) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        (b.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [books, query, selectedCategory, availableOnly]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Library Catalog</Text>
        <TouchableOpacity
          style={styles.filterToggle}
          onPress={() => setAvailableOnly((v) => !v)}
        >
          <Ionicons
            name={availableOnly ? 'checkmark-circle' : 'ellipse-outline'}
            size={16}
            color={availableOnly ? COLORS.success : COLORS.slate600}
          />
          <Text style={styles.filterText}>Available</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={COLORS.slate400} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search title, author, ISBN, or tag..."
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.slate400} />
          </TouchableOpacity>
        )}
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="book-outline" size={36} color={COLORS.slate400} />
            <Text style={styles.emptyText}>No books matched your filter.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.bookCard}
            onPress={() => navigation.navigate('BookDetails', { bookId: item.id })}
          >
            <Image source={{ uri: item.coverUrl }} style={styles.cover} />
            <View style={{ flex: 1 }}>
              <View style={styles.cardTopRow}>
                <Text style={styles.catLabel}>{item.category}</Text>
                <Text
                  style={[
                    styles.availBadge,
                    {
                      color: item.availableCopies > 0 ? COLORS.success : COLORS.danger,
                      backgroundColor:
                        item.availableCopies > 0 ? COLORS.successLight : COLORS.dangerLight,
                    },
                  ]}
                >
                  {item.availableCopies > 0 ? `${item.availableCopies} available` : 'Waitlist'}
                </Text>
              </View>
              <Text style={styles.bookTitle} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.bookAuthor}>{item.author}</Text>
              <View style={styles.metaRow}>
                <Ionicons name="star" size={13} color={COLORS.warning} />
                <Text style={styles.metaText}>{item.rating}</Text>
                <Text style={styles.metaDot}>•</Text>
                <Text style={styles.metaText}>{item.format.toUpperCase()}</Text>
                {item.locationShelf && (
                  <>
                    <Text style={styles.metaDot}>•</Text>
                    <Text style={styles.metaText}>{item.locationShelf}</Text>
                  </>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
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
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  filterText: { fontSize: 12, fontWeight: '700', color: COLORS.slate800 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    borderRadius: 14,
    marginHorizontal: 18,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.slate900 },
  chipsRow: { paddingHorizontal: 18, paddingVertical: 12, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  chipActive: { backgroundColor: COLORS.slate900, borderColor: COLORS.slate900 },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.slate600 },
  chipTextActive: { color: COLORS.white },
  listContent: { paddingHorizontal: 18, paddingBottom: 24, gap: 12 },
  bookCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  cover: { width: 72, height: 102, borderRadius: 10, backgroundColor: COLORS.slate100 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catLabel: { fontSize: 11, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase' },
  availBadge: {
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  bookTitle: { fontSize: 15, fontWeight: '800', color: COLORS.slate900, marginTop: 4 },
  bookAuthor: { fontSize: 12, color: COLORS.slate600, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  metaText: { fontSize: 11, fontWeight: '600', color: COLORS.slate600 },
  metaDot: { color: COLORS.slate400 },
  emptyBox: { alignItems: 'center', marginTop: 50, gap: 8 },
  emptyText: { color: COLORS.slate600, fontWeight: '600' },
});
