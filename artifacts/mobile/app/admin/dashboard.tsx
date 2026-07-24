import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert,
  FlatList, Switch, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAdmin } from '@/context/AdminContext';
import { useProducts } from '@/context/ProductsContext';
import { CATEGORY_CONFIG } from '@/types';
import OrdersAdminScreen from './orders';
import OffersAdminScreen from './offers';
import SettingsAdminScreen from './settings';

type Tab = 'products' | 'orders' | 'offers' | 'settings';

const TABS: Array<{ key: Tab; label: string; icon: string }> = [
  { key: 'products', label: 'Products', icon: 'package' },
  { key: 'orders',   label: 'Orders',   icon: 'shopping-bag' },
  { key: 'offers',   label: 'Offers',   icon: 'tag' },
  { key: 'settings', label: 'Settings', icon: 'settings' },
];

export default function AdminDashboard() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { logout, adminPassword } = useAdmin();
  const { products, loading, refresh, updateProduct, deleteProduct } = useProducts();
  const [activeTab, setActiveTab] = useState<Tab>('products');
  const [refreshing, setRefreshing] = useState(false);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => { logout(); router.replace('/admin'); } },
    ]);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete Product', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try { await deleteProduct(id, adminPassword); }
          catch (e: any) { Alert.alert('Error', e.message ?? 'Failed to delete'); }
        },
      },
    ]);
  };

  const toggleStock = async (id: string, current: boolean) => {
    try { await updateProduct(id, { inStock: !current }, adminPassword); }
    catch (e: any) { Alert.alert('Error', e.message ?? 'Failed to update'); }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Admin Portal</Text>
          <Text style={styles.headerSub}>Khandelwal Super Mart</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Feather name="log-out" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Feather name={tab.icon as any} size={16} color={activeTab === tab.key ? '#1565C0' : '#90A4AE'} />
            <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Products Tab */}
      {activeTab === 'products' && (
        <View style={{ flex: 1 }}>
          {loading ? (
            <View style={styles.center}><ActivityIndicator size="large" color="#1565C0" /></View>
          ) : (
            <FlatList
              data={products}
              keyExtractor={(p) => p.id}
              contentContainerStyle={styles.listContent}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1565C0" />}
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Feather name="package" size={48} color="#90A4AE" />
                  <Text style={styles.emptyTitle}>No Products</Text>
                  <Text style={styles.emptySub}>Tap + to add your first product</Text>
                </View>
              }
              renderItem={({ item }) => {
                const config = CATEGORY_CONFIG[item.category] ?? { color: '#546E7A', bg: '#ECEFF1', icon: 'box' };
                return (
                  <View style={styles.productCard}>
                    <View style={[styles.productIcon, { backgroundColor: config.bg }]}>
                      <Feather name={config.icon as any} size={20} color={config.color} />
                    </View>
                    <View style={styles.productInfo}>
                      <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
                      <Text style={styles.productMeta}>₹{item.price} / {item.unit} · {item.category}</Text>
                    </View>
                    <View style={styles.productActions}>
                      <Switch
                        value={item.inStock}
                        onValueChange={() => toggleStock(item.id, item.inStock)}
                        trackColor={{ true: '#1565C0', false: '#CFD8DC' }}
                        style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
                      />
                      <TouchableOpacity
                        style={styles.editBtn}
                        onPress={() => router.push({ pathname: '/admin/add-product', params: { productId: item.id } })}
                      >
                        <Feather name="edit-2" size={14} color="#1565C0" />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id, item.name)}>
                        <Feather name="trash-2" size={14} color="#B71C1C" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              }}
            />
          )}
          <TouchableOpacity
            style={styles.fab}
            onPress={() => router.push('/admin/add-product')}
          >
            <Feather name="plus" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {activeTab === 'orders' && <OrdersAdminScreen />}
      {activeTab === 'offers' && <OffersAdminScreen />}
      {activeTab === 'settings' && <SettingsAdminScreen />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#1565C0', paddingHorizontal: 16, paddingVertical: 12,
  },
  headerTitle: { fontSize: 17, fontFamily: 'Inter_700Bold', color: '#fff' },
  headerSub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.75)', marginTop: 1 },
  logoutBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  tabBar: {
    flexDirection: 'row', backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#E8EDF5',
  },
  tab: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, gap: 3,
  },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#1565C0' },
  tabLabel: { fontSize: 10, fontFamily: 'Inter_500Medium', color: '#90A4AE' },
  tabLabelActive: { color: '#1565C0', fontFamily: 'Inter_700Bold' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { padding: 16 },
  empty: { paddingTop: 80, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#546E7A' },
  emptySub: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#90A4AE', textAlign: 'center' },
  productCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 14, padding: 12, marginBottom: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  productIcon: {
    width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  productInfo: { flex: 1, marginRight: 8 },
  productName: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E', marginBottom: 3 },
  productMeta: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#78909C' },
  productActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  editBtn: {
    width: 32, height: 32, borderRadius: 8, backgroundColor: '#E8F0FE',
    alignItems: 'center', justifyContent: 'center',
  },
  deleteBtn: {
    width: 32, height: 32, borderRadius: 8, backgroundColor: '#FFEBEE',
    alignItems: 'center', justifyContent: 'center',
  },
  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 58, height: 58, borderRadius: 29, backgroundColor: '#1565C0',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#1565C0', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8,
  },
});
