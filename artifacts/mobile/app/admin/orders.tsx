import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, Alert, ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAdmin } from '@/context/AdminContext';
import { ordersApi, Order } from '@/lib/api';

const STATUS_CONFIG: Record<Order['status'], { label: string; color: string; bg: string; icon: string }> = {
  pending:          { label: 'Pending',          color: '#E65100', bg: '#FFF3E0', icon: 'clock' },
  confirmed:        { label: 'Confirmed',        color: '#1565C0', bg: '#E8F0FE', icon: 'check-circle' },
  out_for_delivery: { label: 'Out for Delivery', color: '#6A1B9A', bg: '#F3E5F5', icon: 'truck' },
  delivered:        { label: 'Delivered',        color: '#2E7D32', bg: '#E8F5E9', icon: 'check' },
  cancelled:        { label: 'Cancelled',        color: '#B71C1C', bg: '#FFEBEE', icon: 'x-circle' },
};

const NEXT_STATUS: Partial<Record<Order['status'], Order['status'][]>> = {
  pending:          ['confirmed', 'cancelled'],
  confirmed:        ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
};

export default function OrdersAdminScreen() {
  const { adminPassword } = useAdmin();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const data = await ordersApi.list(adminPassword);
      setOrders(data);
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to load orders');
    }
  }, [adminPassword]);

  useEffect(() => {
    fetchOrders().finally(() => setLoading(false));
  }, [fetchOrders]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const changeStatus = async (order: Order, newStatus: Order['status']) => {
    setUpdatingId(order.id);
    try {
      const updated = await ordersApi.updateStatus(order.id, newStatus, adminPassword);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusChange = (order: Order) => {
    const nexts = NEXT_STATUS[order.status];
    if (!nexts || nexts.length === 0) return;
    Alert.alert(
      'Update Status',
      `Order #${order.id.slice(-6).toUpperCase()}`,
      [
        ...nexts.map((s) => ({
          text: STATUS_CONFIG[s].label,
          onPress: () => changeStatus(order, s),
        })),
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1565C0" />
      </View>
    );
  }

  const grouped = {
    pending: orders.filter((o) => o.status === 'pending'),
    active: orders.filter((o) => o.status === 'confirmed' || o.status === 'out_for_delivery'),
    done: orders.filter((o) => o.status === 'delivered' || o.status === 'cancelled'),
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1565C0" />}
    >
      {orders.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="inbox" size={48} color="#90A4AE" />
          <Text style={styles.emptyTitle}>No Orders Yet</Text>
          <Text style={styles.emptySub}>Orders from customers will appear here</Text>
        </View>
      ) : (
        <>
          {grouped.pending.length > 0 && (
            <Section title={`🔔 New Orders (${grouped.pending.length})`} orders={grouped.pending} onStatusChange={handleStatusChange} updatingId={updatingId} />
          )}
          {grouped.active.length > 0 && (
            <Section title="🚚 Active" orders={grouped.active} onStatusChange={handleStatusChange} updatingId={updatingId} />
          )}
          {grouped.done.length > 0 && (
            <Section title="✅ Completed" orders={grouped.done} onStatusChange={handleStatusChange} updatingId={updatingId} />
          )}
        </>
      )}
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

function Section({ title, orders, onStatusChange, updatingId }: {
  title: string; orders: Order[];
  onStatusChange: (o: Order) => void; updatingId: string | null;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {orders.map((order) => <OrderCard key={order.id} order={order} onStatusChange={onStatusChange} updatingId={updatingId} />)}
    </View>
  );
}

function OrderCard({ order, onStatusChange, updatingId }: {
  order: Order; onStatusChange: (o: Order) => void; updatingId: string | null;
}) {
  const sc = STATUS_CONFIG[order.status];
  const canChange = !!NEXT_STATUS[order.status]?.length;
  const isUpdating = updatingId === order.id;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.orderId}>#{order.id.slice(-8).toUpperCase()}</Text>
          <Text style={styles.orderDate}>{new Date(order.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
          <Feather name={sc.icon as any} size={12} color={sc.color} />
          <Text style={[styles.statusText, { color: sc.color }]}>{sc.label}</Text>
        </View>
      </View>

      <View style={styles.customerRow}>
        <Feather name="user" size={13} color="#78909C" />
        <Text style={styles.customerName}>{order.customerName}</Text>
        <Feather name="phone" size={13} color="#78909C" style={{ marginLeft: 12 }} />
        <Text style={styles.customerPhone}>{order.phone}</Text>
      </View>

      <View style={styles.addressRow}>
        <Feather name="map-pin" size={13} color="#78909C" />
        <Text style={styles.address} numberOfLines={2}>{order.address}</Text>
      </View>

      <View style={styles.divider} />

      {(order.items as any[]).map((item: any, idx: number) => (
        <View key={idx} style={styles.itemRow}>
          <Text style={styles.itemName}>{item.product.name} × {item.quantity}</Text>
          <Text style={styles.itemPrice}>₹{(item.product.price * item.quantity).toFixed(0)}</Text>
        </View>
      ))}

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalAmount}>₹{order.total.toFixed(0)}</Text>
      </View>

      {canChange && (
        <TouchableOpacity
          style={[styles.statusBtn, isUpdating && styles.statusBtnDisabled]}
          onPress={() => onStatusChange(order)}
          disabled={isUpdating}
        >
          {isUpdating ? <ActivityIndicator size="small" color="#1565C0" /> : (
            <>
              <Feather name="edit-3" size={14} color="#1565C0" />
              <Text style={styles.statusBtnText}>Update Status</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  content: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingTop: 80, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#546E7A' },
  emptySub: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#90A4AE', textAlign: 'center' },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#546E7A', marginBottom: 10 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  orderId: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#1A1A2E' },
  orderDate: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#90A4AE', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  customerRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  customerName: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#37474F' },
  customerPhone: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#37474F' },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 4, marginBottom: 10 },
  address: { flex: 1, fontSize: 12, fontFamily: 'Inter_400Regular', color: '#78909C' },
  divider: { height: 1, backgroundColor: '#EEF2FF', marginBottom: 8 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  itemName: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#546E7A' },
  itemPrice: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#EEF2FF' },
  totalLabel: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#1A1A2E' },
  totalAmount: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#1565C0' },
  statusBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    marginTop: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: '#E8F0FE',
  },
  statusBtnDisabled: { opacity: 0.5 },
  statusBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#1565C0' },
});
