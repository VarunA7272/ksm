import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Product, CATEGORY_CONFIG } from '@/types';
import { useCart } from '@/context/CartContext';
import { useOffers } from '@/context/OffersContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, items } = useCart();
  const { getOffersForProduct } = useOffers();
  const [adding, setAdding] = useState(false);

  const cfg = CATEGORY_CONFIG[product.category] ?? { color: '#546E7A', icon: 'box', bg: '#ECEFF1' };
  const cartItem = items.find((i) => i.product.id === product.id);
  const inCart = !!cartItem;

  // Get first active offer for this product
  const productOffers = getOffersForProduct(product.id, product.category);
  const activeOffer = productOffers[0];

  // Calculate display price
  let displayPrice = product.price;
  let originalPrice: number | null = null;
  if (activeOffer) {
    if (activeOffer.discountType === 'percentage' && activeOffer.discountValue > 0) {
      displayPrice = product.price * (1 - activeOffer.discountValue / 100);
      originalPrice = product.price;
    } else if (activeOffer.discountType === 'flat' && activeOffer.discountValue > 0) {
      displayPrice = Math.max(0, product.price - activeOffer.discountValue);
      originalPrice = product.price;
    }
  }

  const handleAdd = () => {
    if (!product.inStock) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAdding(true);
    // Add with display price so cart total reflects the discount
    addToCart({ ...product, price: displayPrice }, 1);
    setTimeout(() => setAdding(false), 600);
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/product/${product.id}`)}
      activeOpacity={0.85}
    >
      {/* Category icon block */}
      <View style={[styles.iconBlock, { backgroundColor: cfg.bg }]}>
        <Feather name={cfg.icon as any} size={30} color={cfg.color} />
        {!product.inStock && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>Out of Stock</Text>
          </View>
        )}
        {/* Offer badge */}
        {activeOffer && product.inStock && (
          <View style={[styles.offerBadge, { backgroundColor: activeOffer.bannerColor }]}>
            <Text style={styles.offerBadgeText}>
              {activeOffer.badgeText ||
                (activeOffer.discountType === 'percentage' ? `${activeOffer.discountValue}% OFF` :
                  activeOffer.discountType === 'flat' ? `₹${activeOffer.discountValue} OFF` : '🎉 OFFER')}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.unit}>{product.unit}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{Math.round(displayPrice)}</Text>
          {originalPrice !== null && (
            <Text style={styles.originalPrice}>₹{originalPrice}</Text>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.addBtn,
          !product.inStock && styles.addBtnDisabled,
          inCart && styles.addBtnActive,
        ]}
        onPress={handleAdd}
        disabled={!product.inStock || adding}
        activeOpacity={0.8}
      >
        {inCart ? (
          <View style={styles.addBtnInner}>
            <Feather name="check" size={13} color="#fff" />
            <Text style={styles.addBtnText}>In Cart</Text>
          </View>
        ) : (
          <View style={styles.addBtnInner}>
            <Feather name="plus" size={13} color="#fff" />
            <Text style={styles.addBtnText}>Add</Text>
          </View>
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH, backgroundColor: '#FFFFFF', borderRadius: 14,
    overflow: 'hidden', marginBottom: 12,
    shadowColor: '#1565C0', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  iconBlock: { height: 100, alignItems: 'center', justifyContent: 'center' },
  outOfStockOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center',
  },
  outOfStockText: { color: '#fff', fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  offerBadge: {
    position: 'absolute', top: 6, right: 6,
    borderRadius: 8, paddingHorizontal: 6, paddingVertical: 3,
  },
  offerBadgeText: { fontSize: 9, fontFamily: 'Inter_700Bold', color: '#fff' },
  info: { padding: 10, flex: 1 },
  name: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E', marginBottom: 2 },
  unit: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#90A4AE', marginBottom: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#1565C0' },
  originalPrice: {
    fontSize: 12, fontFamily: 'Inter_400Regular', color: '#90A4AE',
    textDecorationLine: 'line-through',
  },
  addBtn: {
    backgroundColor: '#1565C0', marginHorizontal: 10, marginBottom: 10,
    borderRadius: 8, paddingVertical: 8, alignItems: 'center',
  },
  addBtnActive: { backgroundColor: '#2E7D32' },
  addBtnDisabled: { backgroundColor: '#B0BEC5' },
  addBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addBtnText: { color: '#FFFFFF', fontSize: 12, fontFamily: 'Inter_600SemiBold' },
});
