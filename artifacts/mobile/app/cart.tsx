import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Header from '@/components/Header';
import { useCart } from '@/context/CartContext';
import { CartItem } from '@/types';
import { CATEGORY_CONFIG } from '@/types';

export default function CartScreen() {
  const { items, updateQuantity, removeFromCart, totalAmount } = useCart();
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const handleMinus = (item: CartItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (item.quantity <= 1) {
      removeFromCart(item.product.id);
    } else {
      updateQuantity(item.product.id, item.quantity - 1);
    }
  };

  const handlePlus = (item: CartItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateQuantity(item.product.id, item.quantity + 1);
  };

  const handleRemove = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    removeFromCart(id);
  };

  const renderItem = ({ item }: { item: CartItem }) => {
    const cfg = CATEGORY_CONFIG[item.product.category] ?? { color: '#546E7A', icon: 'box', bg: '#ECEFF1' };
    return (
      <View style={styles.itemCard}>
        <View style={[styles.itemIcon, { backgroundColor: cfg.bg }]}>
          <Feather name={cfg.icon as any} size={24} color={cfg.color} />
        </View>

        <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
          <Text style={styles.itemUnit}>₹{item.product.price}/{item.product.unit}</Text>
          <Text style={styles.itemSubtotal}>
            Subtotal: <Text style={styles.itemSubtotalBold}>₹{item.product.price * item.quantity}</Text>
          </Text>
        </View>

        <View style={styles.itemControls}>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => handleMinus(item)} hitSlop={6}>
            <Feather name={item.quantity <= 1 ? 'trash-2' : 'minus'} size={16} color={item.quantity <= 1 ? '#C62828' : '#1565C0'} />
          </TouchableOpacity>
          <Text style={styles.qtyText}>{item.quantity}</Text>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => handlePlus(item)} hitSlop={6}>
            <Feather name="plus" size={16} color="#1565C0" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemove(item.product.id)} hitSlop={8}>
          <Feather name="x" size={16} color="#B0BEC5" />
        </TouchableOpacity>
      </View>
    );
  };

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <Header title="My Cart" showBack />
        <View style={styles.emptyState}>
          <Feather name="shopping-cart" size={64} color="#D0DFFF" />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>Add products from the Products tab</Text>
          <TouchableOpacity
            style={styles.shopBtn}
            onPress={() => router.navigate('/(tabs)/products')}
            activeOpacity={0.85}
          >
            <Text style={styles.shopBtnText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="My Cart" showBack />

      <FlatList
        data={items}
        keyExtractor={(item) => item.product.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items ({items.length})</Text>
              <Text style={styles.summaryValue}>₹{totalAmount}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery</Text>
              <Text style={[styles.summaryValue, { color: '#2E7D32' }]}>Free</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{totalAmount}</Text>
            </View>
          </View>
        }
      />

      <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
        <TouchableOpacity
          style={styles.placeOrderBtn}
          onPress={() => router.push('/checkout')}
          activeOpacity={0.85}
        >
          <Feather name="check-circle" size={20} color="#fff" />
          <Text style={styles.placeOrderText}>Place Order</Text>
          <View style={styles.totalBadge}>
            <Text style={styles.totalBadgeText}>₹{totalAmount}</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#1A1A2E' },
  emptySub: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#78909C', textAlign: 'center' },
  shopBtn: {
    marginTop: 8,
    backgroundColor: '#1565C0',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  shopBtnText: { color: '#fff', fontSize: 15, fontFamily: 'Inter_600SemiBold' },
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
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemInfo: { flex: 1, marginRight: 8 },
  itemName: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E', marginBottom: 2 },
  itemUnit: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#78909C', marginBottom: 4 },
  itemSubtotal: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#546E7A' },
  itemSubtotalBold: { fontFamily: 'Inter_600SemiBold', color: '#1565C0' },
  itemControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F0F4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#1A1A2E', minWidth: 20, textAlign: 'center' },
  removeBtn: {
    marginLeft: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginTop: 6,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  summaryLabel: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#546E7A' },
  summaryValue: { fontSize: 14, fontFamily: 'Inter_500Medium', color: '#1A1A2E' },
  divider: { height: 1, backgroundColor: '#F0F4FF', marginBottom: 12 },
  totalLabel: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#1A1A2E' },
  totalValue: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1565C0' },
  footer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E3EAFF',
  },
  placeOrderBtn: {
    backgroundColor: '#1565C0',
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  placeOrderText: { color: '#fff', fontSize: 16, fontFamily: 'Inter_700Bold' },
  totalBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  totalBadgeText: { color: '#fff', fontSize: 13, fontFamily: 'Inter_600SemiBold' },
});
