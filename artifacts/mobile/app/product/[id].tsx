import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Header from '@/components/Header';
import { useProducts } from '@/context/ProductsContext';
import { useCart } from '@/context/CartContext';
import { CATEGORY_CONFIG } from '@/types';
import * as Linking from 'expo-linking';

const WHATSAPP_NUMBER = '917848827245';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProduct } = useProducts();
  const { addToCart, items } = useCart();
  const insets = useSafeAreaInsets();
  const [quantity, setQuantity] = useState(1);

  const product = getProduct(id ?? '');
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  if (!product) {
    return (
      <View style={styles.container}>
        <Header title="Product" showBack />
        <View style={styles.center}>
          <Feather name="alert-circle" size={48} color="#D0DFFF" />
          <Text style={styles.notFoundText}>Product not found</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const cfg = CATEGORY_CONFIG[product.category] ?? { color: '#546E7A', icon: 'box', bg: '#ECEFF1' };
  const cartItem = items.find((i) => i.product.id === product.id);

  const handleAddToCart = () => {
    if (!product.inStock) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addToCart(product, quantity);
    Alert.alert('Added!', `${quantity}x ${product.name} added to cart`, [
      { text: 'View Cart', onPress: () => router.push('/cart') },
      { text: 'Continue', style: 'cancel' },
    ]);
  };

  const handleBuyNow = () => {
    if (!product.inStock) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addToCart(product, quantity);
    router.push('/checkout');
  };

  const handleWhatsApp = () => {
    const msg = `Hi! I'd like to order:\n• ${product.name} x${quantity} = ₹${product.price * quantity}\n\nTotal: ₹${product.price * quantity}\n\nPlease confirm availability and delivery details. Thank you!`;
    Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`);
  };

  return (
    <View style={styles.container}>
      <Header title="Product Details" showBack showCart />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
      >
        {/* Hero block */}
        <View style={[styles.heroBlock, { backgroundColor: cfg.bg }]}>
          <Feather name={cfg.icon as any} size={72} color={cfg.color} />
          {!product.inStock && (
            <View style={styles.oosOverlay}>
              <Text style={styles.oosText}>Out of Stock</Text>
            </View>
          )}
        </View>

        <View style={styles.content}>
          {/* Category badge */}
          <View style={[styles.catBadge, { backgroundColor: cfg.bg }]}>
            <Text style={[styles.catBadgeText, { color: cfg.color }]}>{product.category}</Text>
          </View>

          {/* Name + stock */}
          <Text style={styles.productName}>{product.name}</Text>
          <View style={styles.stockRow}>
            <View style={[styles.stockBadge, { backgroundColor: product.inStock ? '#E8F5E9' : '#FFEBEE' }]}>
              <View style={[styles.stockDot, { backgroundColor: product.inStock ? '#2E7D32' : '#C62828' }]} />
              <Text style={[styles.stockText, { color: product.inStock ? '#2E7D32' : '#C62828' }]}>
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </Text>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.description}>{product.description}</Text>

          {/* Price */}
          <View style={styles.priceCard}>
            <View>
              <Text style={styles.priceLabel}>Price</Text>
              <Text style={styles.price}>₹{product.price}
                <Text style={styles.priceUnit}> /{product.unit}</Text>
              </Text>
            </View>
            {cartItem && (
              <View style={styles.inCartBadge}>
                <Feather name="shopping-cart" size={14} color="#2E7D32" />
                <Text style={styles.inCartText}>{cartItem.quantity} in cart</Text>
              </View>
            )}
          </View>

          {/* Quantity selector */}
          {product.inStock && (
            <View style={styles.qtyCard}>
              <Text style={styles.qtyLabel}>Quantity</Text>
              <View style={styles.qtyRow}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                  hitSlop={8}
                >
                  <Feather name="minus" size={18} color="#1565C0" />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setQuantity(quantity + 1)}
                  hitSlop={8}
                >
                  <Feather name="plus" size={18} color="#1565C0" />
                </TouchableOpacity>
                <Text style={styles.qtyTotal}>= ₹{product.price * quantity}</Text>
              </View>
            </View>
          )}

          {/* WhatsApp quick enquiry */}
          <TouchableOpacity style={styles.waRow} onPress={handleWhatsApp} activeOpacity={0.8}>
            <Feather name="message-circle" size={18} color="#25D366" />
            <Text style={styles.waRowText}>Enquire on WhatsApp</Text>
            <Feather name="chevron-right" size={16} color="#25D366" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom actions */}
      {product.inStock && (
        <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
          <TouchableOpacity style={styles.addBtn} onPress={handleAddToCart} activeOpacity={0.85}>
            <Feather name="shopping-cart" size={18} color="#1565C0" />
            <Text style={styles.addBtnText}>Add to Cart</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buyBtn} onPress={handleBuyNow} activeOpacity={0.85}>
            <Text style={styles.buyBtnText}>Buy Now</Text>
            <Feather name="arrow-right" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFoundText: { fontSize: 18, fontFamily: 'Inter_600SemiBold', color: '#546E7A' },
  backBtn: { backgroundColor: '#1565C0', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  backBtnText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  heroBlock: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  oosOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  oosText: { color: '#fff', fontSize: 18, fontFamily: 'Inter_700Bold' },
  content: { padding: 20 },
  catBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },
  catBadgeText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  productName: { fontSize: 24, fontFamily: 'Inter_700Bold', color: '#1A1A2E', marginBottom: 10 },
  stockRow: { marginBottom: 12 },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  stockDot: { width: 7, height: 7, borderRadius: 4 },
  stockText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  description: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#546E7A', lineHeight: 22, marginBottom: 16 },
  priceCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  priceLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#78909C', marginBottom: 4 },
  price: { fontSize: 28, fontFamily: 'Inter_700Bold', color: '#1565C0' },
  priceUnit: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#78909C' },
  inCartBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  inCartText: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#2E7D32' },
  qtyCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  qtyLabel: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#546E7A', marginBottom: 12 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qtyBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#E8F0FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#1A1A2E', minWidth: 30, textAlign: 'center' },
  qtyTotal: { fontSize: 18, fontFamily: 'Inter_700Bold', color: '#1565C0', marginLeft: 8 },
  waRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  waRowText: { flex: 1, fontSize: 14, fontFamily: 'Inter_500Medium', color: '#2E7D32' },
  footer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: 'row',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E3EAFF',
  },
  addBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 14,
  },
  addBtnText: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#1565C0' },
  buyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 14,
  },
  buyBtnText: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#fff' },
});
