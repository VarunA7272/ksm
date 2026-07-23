import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useProducts } from '@/context/ProductsContext';
import { CATEGORIES } from '@/types';

const PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');

export default function AddProductScreen() {
  const { productId } = useLocalSearchParams<{ productId?: string }>();
  const { getProduct, addProduct, updateProduct } = useProducts();
  const insets = useSafeAreaInsets();
  const isEdit = !!productId;

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('kg');
  const [category, setCategory] = useState(PRODUCT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [inStock, setInStock] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const topPad = Platform.OS === 'web' ? 44 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  useEffect(() => {
    if (isEdit && productId) {
      const p = getProduct(productId);
      if (p) {
        setName(p.name);
        setPrice(String(p.price));
        setUnit(p.unit);
        setCategory(p.category);
        setDescription(p.description);
        setInStock(p.inStock);
        setImageUrl(p.imageUrl ?? '');
      }
    }
  }, [productId]);

  const handleSave = () => {
    if (!name.trim()) { Alert.alert('Required', 'Product name is required'); return; }
    const priceNum = parseFloat(price);
    if (!price || isNaN(priceNum) || priceNum <= 0) { Alert.alert('Invalid', 'Enter a valid price'); return; }
    if (!unit.trim()) { Alert.alert('Required', 'Unit is required (e.g. kg, ltr, pack)'); return; }
    if (!description.trim()) { Alert.alert('Required', 'Description is required'); return; }

    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    setTimeout(() => {
      const data = {
        name: name.trim(),
        price: priceNum,
        unit: unit.trim(),
        category,
        description: description.trim(),
        inStock,
        imageUrl: imageUrl.trim() || undefined,
      };

      if (isEdit && productId) {
        updateProduct({ ...data, id: productId });
      } else {
        addProduct(data);
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSaving(false);
      router.back();
    }, 300);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Product' : 'Add Product'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad + 100 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Basic Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Product Details</Text>

          <Text style={styles.label}>Product Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Fresh Tomatoes"
            value={name}
            onChangeText={setName}
            placeholderTextColor="#90A4AE"
            returnKeyType="next"
          />

          <View style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.label}>Price (₹) *</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
                placeholderTextColor="#90A4AE"
                returnKeyType="next"
              />
            </View>
            <View style={[styles.flex, { marginLeft: 12 }]}>
              <Text style={styles.label}>Unit *</Text>
              <TextInput
                style={styles.input}
                placeholder="kg, ltr, pack"
                value={unit}
                onChangeText={setUnit}
                placeholderTextColor="#90A4AE"
                returnKeyType="next"
                autoCapitalize="none"
              />
            </View>
          </View>

          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Short product description"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            placeholderTextColor="#90A4AE"
            textAlignVertical="top"
          />

          <Text style={styles.label}>Image URL (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="https://example.com/image.jpg"
            value={imageUrl}
            onChangeText={setImageUrl}
            placeholderTextColor="#90A4AE"
            autoCapitalize="none"
            keyboardType="url"
            returnKeyType="next"
          />
        </View>

        {/* Category */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Category</Text>
          <View style={styles.catGrid}>
            {PRODUCT_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, category === cat && styles.catChipActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setCategory(cat);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.catChipText, category === cat && styles.catChipTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Stock Toggle */}
        <View style={styles.card}>
          <View style={styles.stockRow}>
            <View>
              <Text style={styles.cardTitle}>In Stock</Text>
              <Text style={styles.stockSub}>Toggle off to mark as unavailable</Text>
            </View>
            <Switch
              value={inStock}
              onValueChange={(v) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setInStock(v);
              }}
              trackColor={{ false: '#FFCDD2', true: '#C8E6C9' }}
              thumbColor={inStock ? '#2E7D32' : '#C62828'}
              ios_backgroundColor="#FFCDD2"
            />
          </View>
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          <Feather name={isEdit ? 'save' : 'plus-circle'} size={20} color="#fff" />
          <Text style={styles.saveBtnText}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Product'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  header: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#fff' },
  content: { padding: 16, gap: 14 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#1A1A2E', marginBottom: 14 },
  label: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#546E7A', marginBottom: 6 },
  input: {
    borderWidth: 1.5,
    borderColor: '#D0DFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#1A1A2E',
    backgroundColor: '#F8FAFF',
    marginBottom: 14,
  },
  textArea: { height: 80, paddingTop: 12 },
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D0DFFF',
    backgroundColor: '#F8FAFF',
  },
  catChipActive: { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  catChipText: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#546E7A' },
  catChipTextActive: { color: '#fff', fontFamily: 'Inter_600SemiBold' },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stockSub: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#78909C', marginTop: 2 },
  footer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E3EAFF',
  },
  saveBtn: {
    backgroundColor: '#1565C0',
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: { color: '#fff', fontSize: 16, fontFamily: 'Inter_700Bold' },
});
