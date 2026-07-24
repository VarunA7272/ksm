import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, Alert, Switch, ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAdmin } from '@/context/AdminContext';
import { useOffers } from '@/context/OffersContext';
import { offersApi, Offer } from '@/lib/api';
import { CATEGORIES } from '@/types';

const DISCOUNT_TYPES = [
  { value: 'label', label: 'Badge Only (no price change)' },
  { value: 'percentage', label: 'Percentage Off' },
  { value: 'flat', label: 'Flat Amount Off' },
];

const APPLIES_TO = [
  { value: 'all', label: 'All Products' },
  { value: 'category', label: 'Specific Category' },
  { value: 'product', label: 'Specific Product' },
];

const BANNER_COLORS = ['#E53935', '#FF6B35', '#2E7D32', '#1565C0', '#6A1B9A', '#AD1457'];

export default function AddOfferScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { offerId } = useLocalSearchParams<{ offerId?: string }>();
  const { adminPassword } = useAdmin();
  const { refresh } = useOffers();

  const isEdit = !!offerId;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'label' | 'percentage' | 'flat'>('label');
  const [discountValue, setDiscountValue] = useState('0');
  const [badgeText, setBadgeText] = useState('');
  const [appliesTo, setAppliesTo] = useState<'all' | 'category' | 'product'>('all');
  const [category, setCategory] = useState('');
  const [productId, setProductId] = useState('');
  const [active, setActive] = useState(true);
  const [showOnBanner, setShowOnBanner] = useState(false);
  const [bannerColor, setBannerColor] = useState('#E53935');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    offersApi.listAll(adminPassword).then((offers) => {
      const o = offers.find((x) => x.id === offerId);
      if (o) {
        setTitle(o.title);
        setDescription(o.description);
        setDiscountType(o.discountType as any);
        setDiscountValue(String(o.discountValue));
        setBadgeText(o.badgeText);
        setAppliesTo(o.appliesTo as any);
        setCategory(o.category ?? '');
        setProductId(o.productId ?? '');
        setActive(o.active);
        setShowOnBanner(o.showOnBanner);
        setBannerColor(o.bannerColor);
      }
    }).finally(() => setLoading(false));
  }, [isEdit, offerId, adminPassword]);

  const handleSave = async () => {
    if (!title.trim()) { Alert.alert('Error', 'Offer title is required.'); return; }

    const data: Omit<Offer, 'id' | 'createdAt'> = {
      title: title.trim(),
      description: description.trim(),
      discountType,
      discountValue: parseFloat(discountValue) || 0,
      badgeText: badgeText.trim(),
      appliesTo,
      category: appliesTo === 'category' ? category : null,
      productId: appliesTo === 'product' ? productId.trim() : null,
      active,
      showOnBanner,
      bannerColor,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await offersApi.update(offerId!, data, adminPassword);
      } else {
        await offersApi.create(data, adminPassword);
      }
      await refresh();
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to save offer');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#1565C0" /></View>;
  }

  const categories = CATEGORIES.filter((c) => c !== 'All');

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Offer' : 'New Offer'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.label}>Offer Title *</Text>
          <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="e.g. Weekend Special" />

          <Text style={[styles.label, styles.mt]}>Description</Text>
          <TextInput style={[styles.input, styles.multi]} value={description} onChangeText={setDescription} placeholder="Optional details" multiline numberOfLines={2} />

          <Text style={[styles.label, styles.mt]}>Badge Text</Text>
          <TextInput style={styles.input} value={badgeText} onChangeText={setBadgeText} placeholder="e.g. 10% OFF, Buy 1 Get 1" />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Discount Type</Text>
          {DISCOUNT_TYPES.map((dt) => (
            <TouchableOpacity key={dt.value} style={styles.radioRow} onPress={() => setDiscountType(dt.value as any)}>
              <View style={[styles.radio, discountType === dt.value && styles.radioActive]}>
                {discountType === dt.value && <View style={styles.radioDot} />}
              </View>
              <Text style={styles.radioLabel}>{dt.label}</Text>
            </TouchableOpacity>
          ))}
          {discountType !== 'label' && (
            <>
              <Text style={[styles.label, styles.mt]}>
                {discountType === 'percentage' ? 'Discount %' : 'Amount Off (₹)'}
              </Text>
              <TextInput style={styles.input} value={discountValue} onChangeText={setDiscountValue} keyboardType="numeric" placeholder="0" />
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Applies To</Text>
          {APPLIES_TO.map((at) => (
            <TouchableOpacity key={at.value} style={styles.radioRow} onPress={() => setAppliesTo(at.value as any)}>
              <View style={[styles.radio, appliesTo === at.value && styles.radioActive]}>
                {appliesTo === at.value && <View style={styles.radioDot} />}
              </View>
              <Text style={styles.radioLabel}>{at.label}</Text>
            </TouchableOpacity>
          ))}
          {appliesTo === 'category' && (
            <>
              <Text style={[styles.label, styles.mt]}>Category</Text>
              <View style={styles.chipRow}>
                {categories.map((c) => (
                  <TouchableOpacity key={c} style={[styles.chip, category === c && styles.chipActive]} onPress={() => setCategory(c)}>
                    <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
          {appliesTo === 'product' && (
            <>
              <Text style={[styles.label, styles.mt]}>Product ID</Text>
              <TextInput style={styles.input} value={productId} onChangeText={setProductId} placeholder="Paste product UUID" autoCapitalize="none" />
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Display</Text>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Active (visible to customers)</Text>
            <Switch value={active} onValueChange={setActive} trackColor={{ true: '#1565C0' }} />
          </View>
          <View style={[styles.switchRow, styles.mt]}>
            <Text style={styles.switchLabel}>Show on Home Banner</Text>
            <Switch value={showOnBanner} onValueChange={setShowOnBanner} trackColor={{ true: '#1565C0' }} />
          </View>
          {showOnBanner && (
            <>
              <Text style={[styles.label, styles.mt]}>Banner Color</Text>
              <View style={styles.colorRow}>
                {BANNER_COLORS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.colorSwatch, { backgroundColor: c }, bannerColor === c && styles.colorSwatchActive]}
                    onPress={() => setBannerColor(c)}
                  />
                ))}
              </View>
            </>
          )}
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave} disabled={saving}
        >
          {saving ? <ActivityIndicator color="#fff" /> : (
            <>
              <Feather name="check" size={18} color="#fff" />
              <Text style={styles.saveBtnText}>{isEdit ? 'Update Offer' : 'Create Offer'}</Text>
            </>
          )}
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#1565C0', paddingHorizontal: 16, paddingVertical: 12,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontFamily: 'Inter_700Bold', color: '#fff' },
  content: { padding: 16, gap: 14 },
  card: {
    backgroundColor: '#fff', borderRadius: 18, padding: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  sectionLabel: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#1A1A2E', marginBottom: 12 },
  label: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#546E7A', marginBottom: 6 },
  mt: { marginTop: 14 },
  input: {
    borderWidth: 1.5, borderColor: '#E0E8FF', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, fontFamily: 'Inter_400Regular', color: '#1A1A2E', backgroundColor: '#FAFBFF',
  },
  multi: { height: 72, textAlignVertical: 'top' },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#B0BEC5', alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: '#1565C0' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#1565C0' },
  radioLabel: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#37474F' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1.5, borderColor: '#E0E8FF', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  chipActive: { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  chipText: { fontSize: 12, fontFamily: 'Inter_500Medium', color: '#546E7A' },
  chipTextActive: { color: '#fff' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchLabel: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#37474F', flex: 1 },
  colorRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  colorSwatch: { width: 32, height: 32, borderRadius: 16 },
  colorSwatchActive: { borderWidth: 3, borderColor: '#1A1A2E' },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#1565C0', borderRadius: 16, paddingVertical: 16,
    shadowColor: '#1565C0', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10, elevation: 5,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#fff' },
});
