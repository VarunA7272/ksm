import React, { useState } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, Alert, Linking, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useCart } from '@/context/CartContext';
import { useSettings } from '@/context/SettingsContext';
import { ordersApi } from '@/lib/api';

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, totalAmount, clearCart } = useCart();
  const { settings } = useSettings();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const whatsappNumber = (settings.whatsapp ?? '+917848827245').replace(/\D/g, '');

  const handlePlaceOrder = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      Alert.alert('Missing Details', 'Please fill in all fields to continue.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      Alert.alert('Invalid Phone', 'Please enter a valid 10-digit phone number.');
      return;
    }

    setLoading(true);
    try {
      // Save order to database
      const orderItems = items.map((item) => ({
        product: {
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          unit: item.product.unit,
          category: item.product.category,
        },
        quantity: item.quantity,
      }));

      await ordersApi.create({
        customerName: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        items: orderItems,
        total: totalAmount,
      });
    } catch (e) {
      // Order save failed — still send on WhatsApp
      console.warn('Failed to save order to DB:', e);
    }

    // Build WhatsApp message
    const itemLines = items
      .map((i) => `• ${i.product.name} (${i.product.unit}) x${i.quantity} — ₹${(i.product.price * i.quantity).toFixed(0)}`)
      .join('\n');

    const message = [
      `🛒 *New Order — ${settings.store_name}*`,
      '',
      `*Customer:* ${name.trim()}`,
      `*Phone:* ${phone.trim()}`,
      `*Address:* ${address.trim()}`,
      '',
      '*Items:*',
      itemLines,
      '',
      `*Total: ₹${totalAmount.toFixed(0)}*`,
      '',
      '_Order placed via the KSM app_',
    ].join('\n');

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    setLoading(false);
    await clearCart();
    await Linking.openURL(url);
    router.replace('/(tabs)');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Order Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Summary</Text>
          {items.map((item) => (
            <View key={item.product.id} style={styles.summaryRow}>
              <Text style={styles.summaryName} numberOfLines={1}>
                {item.product.name} × {item.quantity}
              </Text>
              <Text style={styles.summaryPrice}>₹{(item.product.price * item.quantity).toFixed(0)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>₹{totalAmount.toFixed(0)}</Text>
          </View>
        </View>

        {/* Delivery Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Delivery Details</Text>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Your name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="10-digit mobile number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={15}
          />
          <Text style={styles.label}>Delivery Address</Text>
          <TextInput
            style={[styles.input, styles.multiInput]}
            placeholder="House no., street, area..."
            value={address}
            onChangeText={setAddress}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.whatsappNote}>
          <Feather name="message-circle" size={16} color="#25D366" />
          <Text style={styles.whatsappNoteText}>
            Your order will be sent on WhatsApp to {settings.store_name} for confirmation.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.placeBtn, loading && styles.placeBtnDisabled]}
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Feather name="message-circle" size={18} color="#fff" />
              <Text style={styles.placeBtnText}>Place Order via WhatsApp</Text>
            </>
          )}
        </TouchableOpacity>
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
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
  cardTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#1A1A2E', marginBottom: 14 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryName: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular', color: '#37474F', marginRight: 8 },
  summaryPrice: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E' },
  divider: { height: 1, backgroundColor: '#EEF2FF', marginVertical: 10 },
  totalLabel: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#1A1A2E' },
  totalAmount: { fontSize: 17, fontFamily: 'Inter_700Bold', color: '#1565C0' },
  label: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#546E7A', marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1.5, borderColor: '#E0E8FF', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, fontFamily: 'Inter_400Regular', color: '#1A1A2E', backgroundColor: '#FAFBFF',
  },
  multiInput: { height: 80, textAlignVertical: 'top' },
  whatsappNote: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#E8F5E9', borderRadius: 12, padding: 12,
  },
  whatsappNoteText: { flex: 1, fontSize: 12, fontFamily: 'Inter_400Regular', color: '#2E7D32' },
  placeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#25D366', borderRadius: 16, paddingVertical: 16,
    shadowColor: '#25D366', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10, elevation: 5,
  },
  placeBtnDisabled: { opacity: 0.6 },
  placeBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#fff' },
});
