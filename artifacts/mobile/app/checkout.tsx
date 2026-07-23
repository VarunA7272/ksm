import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Header from '@/components/Header';
import { useCart } from '@/context/CartContext';

const WHATSAPP_NUMBER = '+917848827245';

export default function CheckoutScreen() {
  const { items, totalAmount, clearCart } = useCart();
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [sending, setSending] = useState(false);

  const buildMessage = () => {
    const itemLines = items
      .map((i) => `• ${i.product.name} x${i.quantity} = ₹${i.product.price * i.quantity}`)
      .join('\n');

    return (
      `🛒 *New Order - Khandelwal Super Mart*\n\n` +
      `👤 Name: ${name.trim()}\n` +
      `📱 Phone: ${phone.trim()}\n` +
      `🏠 Address: ${address.trim()}\n\n` +
      `*Order Details:*\n${itemLines}\n\n` +
      `*Order Total: ₹${totalAmount}*\n\n` +
      `Please confirm my order. Thank you! 🙏`
    );
  };

  const handleOrder = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter your name');
      return;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      Alert.alert('Required', 'Please enter a valid phone number');
      return;
    }
    if (!address.trim()) {
      Alert.alert('Required', 'Please enter your delivery address');
      return;
    }

    setSending(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const message = buildMessage();
    const url = `https://wa.me/${WHATSAPP_NUMBER.replace('+', '')}?text=${encodeURIComponent(message)}`;

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        Alert.alert('WhatsApp not found', 'Please install WhatsApp to place an order.');
        setSending(false);
        return;
      }
      await Linking.openURL(url);
      clearCart();
      setTimeout(() => {
        router.replace('/(tabs)/products');
      }, 500);
    } catch {
      Alert.alert('Error', 'Could not open WhatsApp. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <Header title="Place Order" showBack />
        <View style={styles.emptyState}>
          <Feather name="shopping-cart" size={56} color="#D0DFFF" />
          <Text style={styles.emptyTitle}>Cart is empty</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="Place Order" showBack />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Order Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Summary</Text>
          {items.map((item) => (
            <View key={item.product.id} style={styles.orderItem}>
              <Text style={styles.orderItemName} numberOfLines={1}>
                {item.product.name}
              </Text>
              <Text style={styles.orderItemQty}>x{item.quantity}</Text>
              <Text style={styles.orderItemPrice}>₹{item.product.price * item.quantity}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{totalAmount}</Text>
          </View>
        </View>

        {/* Delivery Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Details</Text>
          <Text style={styles.hint}>
            This information will be included in your WhatsApp order message.
          </Text>

          <Text style={styles.fieldLabel}>Full Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            placeholderTextColor="#90A4AE"
            value={name}
            onChangeText={setName}
            returnKeyType="next"
            autoCapitalize="words"
          />

          <Text style={styles.fieldLabel}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter 10-digit mobile number"
            placeholderTextColor="#90A4AE"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            returnKeyType="next"
            maxLength={13}
          />

          <Text style={styles.fieldLabel}>Delivery Address *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="House no., Street, Area, City"
            placeholderTextColor="#90A4AE"
            value={address}
            onChangeText={setAddress}
            multiline
            numberOfLines={3}
            returnKeyType="done"
            textAlignVertical="top"
          />
        </View>

        {/* How it works */}
        <View style={styles.infoBox}>
          <Feather name="info" size={16} color="#1565C0" />
          <Text style={styles.infoText}>
            Tapping "Send via WhatsApp" will open WhatsApp with your order details pre-filled.
            The store owner will confirm your order and arrange delivery.
          </Text>
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
        <TouchableOpacity
          style={[styles.waBtn, sending && styles.waBtnDisabled]}
          onPress={handleOrder}
          disabled={sending}
          activeOpacity={0.85}
        >
          <Feather name="message-circle" size={20} color="#fff" />
          <Text style={styles.waBtnText}>
            {sending ? 'Opening WhatsApp...' : 'Send Order via WhatsApp'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#1A1A2E' },
  backBtn: { backgroundColor: '#1565C0', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  backBtnText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 18,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#1A1A2E', marginBottom: 14 },
  orderItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  orderItemName: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular', color: '#1A1A2E' },
  orderItemQty: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#78909C', marginRight: 12 },
  orderItemPrice: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#1565C0' },
  divider: { height: 1, backgroundColor: '#F0F4FF', marginVertical: 10 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#1A1A2E' },
  totalValue: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1565C0' },
  hint: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#78909C', marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E', marginBottom: 6 },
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
  infoBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#E8F0FE',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 12,
    padding: 14,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#1565C0',
    lineHeight: 20,
  },
  footer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E3EAFF',
  },
  waBtn: {
    backgroundColor: '#25D366',
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  waBtnDisabled: { opacity: 0.7 },
  waBtnText: { color: '#fff', fontSize: 16, fontFamily: 'Inter_700Bold' },
});
