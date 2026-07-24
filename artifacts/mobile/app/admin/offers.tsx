import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, Alert, Switch, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useAdmin } from '@/context/AdminContext';
import { offersApi, Offer } from '@/lib/api';

export default function OffersAdminScreen() {
  const router = useRouter();
  const { adminPassword } = useAdmin();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOffers = useCallback(async () => {
    try {
      const data = await offersApi.listAll(adminPassword);
      setOffers(data);
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to load offers');
    }
  }, [adminPassword]);

  useEffect(() => {
    fetchOffers().finally(() => setLoading(false));
  }, [fetchOffers]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOffers();
    setRefreshing(false);
  };

  const toggleActive = async (offer: Offer) => {
    try {
      const updated = await offersApi.update(offer.id, { active: !offer.active }, adminPassword);
      setOffers((prev) => prev.map((o) => (o.id === offer.id ? updated : o)));
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to update offer');
    }
  };

  const handleDelete = (offer: Offer) => {
    Alert.alert('Delete Offer', `Delete "${offer.title}"?`, [
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await offersApi.delete(offer.id, adminPassword);
            setOffers((prev) => prev.filter((o) => o.id !== offer.id));
          } catch (e: any) {
            Alert.alert('Error', e.message ?? 'Failed to delete offer');
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#1565C0" /></View>;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1565C0" />}
      >
        {offers.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="tag" size={48} color="#90A4AE" />
            <Text style={styles.emptyTitle}>No Offers Yet</Text>
            <Text style={styles.emptySub}>Tap + to create your first offer</Text>
          </View>
        ) : (
          offers.map((offer) => (
            <View key={offer.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleRow}>
                  {offer.badgeText ? (
                    <View style={[styles.badge, { backgroundColor: offer.bannerColor }]}>
                      <Text style={styles.badgeText}>{offer.badgeText}</Text>
                    </View>
                  ) : null}
                  <Text style={styles.offerTitle} numberOfLines={1}>{offer.title}</Text>
                </View>
                <Switch
                  value={offer.active}
                  onValueChange={() => toggleActive(offer)}
                  trackColor={{ true: '#1565C0' }}
                />
              </View>

              {!!offer.description && (
                <Text style={styles.offerDesc} numberOfLines={2}>{offer.description}</Text>
              )}

              <View style={styles.metaRow}>
                <View style={styles.metaChip}>
                  <Text style={styles.metaText}>
                    {offer.discountType === 'label' ? 'Badge only' :
                      offer.discountType === 'percentage' ? `${offer.discountValue}% off` :
                      `₹${offer.discountValue} off`}
                  </Text>
                </View>
                <View style={styles.metaChip}>
                  <Text style={styles.metaText}>
                    {offer.appliesTo === 'all' ? 'All products' :
                      offer.appliesTo === 'category' ? `Category: ${offer.category}` :
                      'Specific product'}
                  </Text>
                </View>
                {offer.showOnBanner && (
                  <View style={[styles.metaChip, { backgroundColor: '#E8F5E9' }]}>
                    <Text style={[styles.metaText, { color: '#2E7D32' }]}>On Banner</Text>
                  </View>
                )}
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => router.push({ pathname: '/admin/add-offer', params: { offerId: offer.id } })}
                >
                  <Feather name="edit-2" size={14} color="#1565C0" />
                  <Text style={styles.editBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(offer)}>
                  <Feather name="trash-2" size={14} color="#B71C1C" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/admin/add-offer')}
      >
        <Feather name="plus" size={26} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16 },
  empty: { paddingTop: 80, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#546E7A' },
  emptySub: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#90A4AE', textAlign: 'center' },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, marginRight: 8 },
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 10, fontFamily: 'Inter_700Bold', color: '#fff' },
  offerTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#1A1A2E', flex: 1 },
  offerDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#78909C', marginBottom: 10 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  metaChip: { backgroundColor: '#EEF2FF', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  metaText: { fontSize: 11, fontFamily: 'Inter_500Medium', color: '#546E7A' },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  editBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: '#E8F0FE', borderRadius: 10, paddingVertical: 8,
  },
  editBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#1565C0' },
  deleteBtn: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: '#FFEBEE',
    alignItems: 'center', justifyContent: 'center',
  },
  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: '#1565C0', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#1565C0', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8,
  },
});
