import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '@/components/Header';
import { CATEGORIES, CATEGORY_CONFIG } from '@/types';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/context/ProductsContext';

const CATEGORIES_DISPLAY = CATEGORIES.filter((c) => c !== 'All');

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { totalItems } = useCart();
  const { products } = useProducts();
  const bottomPad = Platform.OS === 'web' ? 100 : insets.bottom + 68;

  return (
    <View style={styles.container}>
      <Header title="Khandelwal Super Mart" showCart />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad }}
      >
        {/* Hero Banner */}
        <LinearGradient
          colors={['#1565C0', '#1976D2', '#42A5F5']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          <View style={styles.bannerContent}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>KSM</Text>
            </View>
            <Text style={styles.bannerTitle}>Khandelwal Super Mart</Text>
            <Text style={styles.tagline}>Your Neighbourhood Super Mart</Text>
            <Text style={styles.location}>Jabalpur, Madhya Pradesh</Text>
          </View>

          {/* Decorative circles */}
          <View style={styles.deco1} />
          <View style={styles.deco2} />
        </LinearGradient>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{products.length}+</Text>
            <Text style={styles.statLabel}>Products</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNum}>6</Text>
            <Text style={styles.statLabel}>Categories</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNum}>Fast</Text>
            <Text style={styles.statLabel}>Delivery</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickRow}>
            <TouchableOpacity
              style={styles.quickCard}
              onPress={() => router.navigate('/(tabs)/products')}
              activeOpacity={0.8}
            >
              <View style={[styles.quickIcon, { backgroundColor: '#E8F0FE' }]}>
                <Feather name="shopping-bag" size={24} color="#1565C0" />
              </View>
              <Text style={styles.quickLabel}>Shop Now</Text>
              <Text style={styles.quickSub}>Browse all products</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickCard}
              onPress={() => router.push('/cart')}
              activeOpacity={0.8}
            >
              <View style={[styles.quickIcon, { backgroundColor: '#E8F5E9' }]}>
                <Feather name="shopping-cart" size={24} color="#2E7D32" />
                {totalItems > 0 && (
                  <View style={styles.quickBadge}>
                    <Text style={styles.quickBadgeText}>{totalItems}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.quickLabel}>My Cart</Text>
              <Text style={styles.quickSub}>
                {totalItems > 0 ? `${totalItems} item${totalItems > 1 ? 's' : ''}` : 'Empty'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickCard}
              onPress={() => router.navigate('/(tabs)/contact')}
              activeOpacity={0.8}
            >
              <View style={[styles.quickIcon, { backgroundColor: '#FCE4EC' }]}>
                <Feather name="phone" size={24} color="#AD1457" />
              </View>
              <Text style={styles.quickLabel}>Contact</Text>
              <Text style={styles.quickSub}>Call or WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <View style={styles.catGrid}>
            {CATEGORIES_DISPLAY.map((cat) => {
              const cfg = CATEGORY_CONFIG[cat];
              return (
                <TouchableOpacity
                  key={cat}
                  style={styles.catCard}
                  onPress={() => router.navigate(`/(tabs)/products?category=${encodeURIComponent(cat)}`)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.catIcon, { backgroundColor: cfg.bg }]}>
                    <Feather name={cfg.icon as any} size={22} color={cfg.color} />
                  </View>
                  <Text style={styles.catLabel} numberOfLines={2}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Store Info Strip */}
        <View style={styles.infoStrip}>
          <Feather name="clock" size={16} color="#1565C0" />
          <Text style={styles.infoText}>Open: Mon–Sat 8AM–9PM, Sun 9AM–7PM</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  banner: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 28,
    overflow: 'hidden',
    position: 'relative',
  },
  bannerContent: { zIndex: 2 },
  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  logoText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  tagline: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    marginBottom: 4,
  },
  location: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  deco1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.08)',
    right: -20,
    top: -20,
  },
  deco2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.06)',
    right: 40,
    bottom: -10,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    paddingVertical: 16,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statCard: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#1565C0' },
  statLabel: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#546E7A', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#E3EAFF', marginVertical: 4 },
  section: { marginTop: 24, paddingHorizontal: 16 },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#1A1A2E',
    marginBottom: 14,
  },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  quickIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  quickLabel: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E', marginBottom: 2 },
  quickSub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#78909C' },
  quickBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF5252',
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickBadgeText: { color: '#fff', fontSize: 9, fontFamily: 'Inter_700Bold' },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  catCard: {
    width: '30%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  catIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  catLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: '#1A1A2E',
    textAlign: 'center',
  },
  infoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F0FE',
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 8,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#1565C0',
    flex: 1,
  },
});
