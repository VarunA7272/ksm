import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '@/components/Header';
import ProductCard from '@/components/ProductCard';
import { useProducts } from '@/context/ProductsContext';
import { CATEGORIES } from '@/types';

export default function ProductsScreen() {
  const insets = useSafeAreaInsets();
  const { products, loading } = useProducts();
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const bottomPad = Platform.OS === 'web' ? 100 : insets.bottom + 68;

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCat === 'All' || p.category === selectedCat;
      const matchSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, search, selectedCat]);

  const renderProduct = useCallback(
    ({ item, index }: { item: typeof filtered[0]; index: number }) => {
      if (index % 2 === 0) {
        const next = filtered[index + 1];
        return (
          <View style={styles.row}>
            <ProductCard product={item} />
            {next ? <ProductCard product={next} /> : <View style={styles.halfPlaceholder} />}
          </View>
        );
      }
      return null;
    },
    [filtered]
  );

  const evenProducts = filtered.filter((_, i) => i % 2 === 0);

  return (
    <View style={styles.container}>
      <Header title="Products" showCart />

      {/* Search */}
      <View style={styles.searchWrap}>
        <Feather name="search" size={18} color="#78909C" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#90A4AE"
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
            <Feather name="x-circle" size={18} color="#90A4AE" />
          </TouchableOpacity>
        )}
      </View>

      {/* Category filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.catScroll}
        contentContainerStyle={styles.catContent}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.catPill, selectedCat === cat && styles.catPillActive]}
            onPress={() => setSelectedCat(cat)}
            activeOpacity={0.8}
          >
            <Text style={[styles.catPillText, selectedCat === cat && styles.catPillTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1565C0" />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.center}>
          <Feather name="search" size={48} color="#B0BEC5" />
          <Text style={styles.emptyTitle}>No Products Found</Text>
          <Text style={styles.emptySub}>Try a different search or category</Text>
        </View>
      ) : (
        <FlatList
          data={evenProducts}
          keyExtractor={(_, i) => String(i)}
          renderItem={renderProduct}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPad }]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!filtered.length}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#D0DFFF',
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#1A1A2E',
    padding: 0,
  },
  catScroll: { marginTop: 12 },
  catContent: { paddingHorizontal: 16, gap: 8 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#D0DFFF',
  },
  catPillActive: {
    backgroundColor: '#1565C0',
    borderColor: '#1565C0',
  },
  catPillText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: '#546E7A',
  },
  catPillTextActive: {
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
  },
  list: { paddingHorizontal: 16, paddingTop: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 0 },
  halfPlaceholder: { width: '48%' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold', color: '#546E7A' },
  emptySub: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#90A4AE' },
});
