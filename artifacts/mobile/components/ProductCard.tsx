import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Product, CATEGORY_CONFIG } from '@/types';
import { useCart } from '@/context/CartContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, items } = useCart();
  const [adding, setAdding] = useState(false);

  const cfg = CATEGORY_CONFIG[product.category] ?? { color: '#546E7A', icon: 'box', bg: '#ECEFF1' };
  const cartItem = items.find((i) => i.product.id === product.id);
  const inCart = !!cartItem;

  const handleAdd = () => {
    if (!product.inStock) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAdding(true);
    addToCart(product, 1);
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
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.category}>{product.category}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{product.price}</Text>
          <Text style={styles.unit}>/{product.unit}</Text>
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
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  iconBlock: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  info: {
    padding: 10,
    flex: 1,
  },
  name: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: '#1A1A2E',
    marginBottom: 2,
  },
  category: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: '#78909C',
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#1565C0',
  },
  unit: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: '#78909C',
    marginLeft: 1,
  },
  addBtn: {
    backgroundColor: '#1565C0',
    marginHorizontal: 10,
    marginBottom: 10,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  addBtnActive: {
    backgroundColor: '#2E7D32',
  },
  addBtnDisabled: {
    backgroundColor: '#B0BEC5',
  },
  addBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
});
