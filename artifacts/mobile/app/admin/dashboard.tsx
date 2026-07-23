import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Platform,
  Switch,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useProducts } from '@/context/ProductsContext';
import { useAdmin } from '@/context/AdminContext';
import { Product, CATEGORY_CONFIG } from '@/types';

export default function AdminDashboard() {
  const { products, deleteProduct, updateProduct } = useProducts();
  const { logout } = useAdmin();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 44 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 100 : insets.bottom + 16;

  const handleDelete = (product: Product) => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            deleteProduct(product.id);
          },
        },
      ]
    );
  };

  const handleToggleStock = (product: Product) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateProduct({ ...product, inStock: !product.inStock });
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout from admin?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/(tabs)/contact');
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Product }) => {
    const cfg = CATEGORY_CONFIG[item.category] ?? { color: '#546E7A', icon: 'box', bg: '#ECEFF1' };
    return (
      <View style={styles.itemCard}>
        <View style={[styles.itemIcon, { backgroundColor: cfg.bg }]}>
          <Feather name={cfg.icon as any} size={22} color={cfg.color} />
        </View>

        <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.itemMeta}>
            {item.category} • ₹{item.price}/{item.unit}
          </Text>
        </View>

        <View style={styles.itemActions}>
          <Switch
            value={item.inStock}
            onValueChange={() => handleToggleStock(item)}
            trackColor={{ false: '#FFCDD2', true: '#C8E6C9' }}
            thumbColor={item.inStock ? '#2E7D32' : '#C62828'}
            ios_backgroundColor="#FFCDD2"
            style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
          />
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => router.push({ pathname: '/admin/add-product', params: { productId: item.id } })}
            hitSlop={6}
          >
            <Feather name="edit-2" size={16} color="#1565C0" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleDelete(item)}
            hitSlop={6}
          >
            <Feather name="trash-2" size={16} color="#C62828" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View>
          <Text style={styles.headerTitle}>Manage Products</Text>
          <Text style={styles.headerSub}>{products.length} total products</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} hitSlop={8}>
          <Feather name="log-out" size={18} color="#C62828" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 80 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="package" size={48} color="#D0DFFF" />
            <Text style={styles.emptyTitle}>No Products</Text>
            <Text style={styles.emptySub}>Add your first product using the + button below</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { bottom: bottomPad + 20 }]}
        onPress={() => router.push('/admin/add-product')}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={26} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  header: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 20,
    paddingBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerTitle: { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#fff' },
  headerSub: { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { padding: 16, gap: 10 },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  itemIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemInfo: { flex: 1, marginRight: 8 },
  itemName: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E', marginBottom: 3 },
  itemMeta: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#78909C' },
  itemActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  editBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#E8F0FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FFEBEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: { paddingTop: 80, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#546E7A' },
  emptySub: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#90A4AE', textAlign: 'center', paddingHorizontal: 32 },
  fab: {
    position: 'absolute',
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#1565C0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
});
