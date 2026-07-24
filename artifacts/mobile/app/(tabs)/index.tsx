import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/context/ProductsContext';
import { useOffers } from '@/context/OffersContext';
import { useSettings } from '@/context/SettingsContext';
import { CATEGORIES, CATEGORY_CONFIG } from '@/types';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { totalItems } = useCart();
  const { products, loading: productsLoading, refresh: refreshProducts } = useProducts();
  const { offers, loading: offersLoading, refresh: refreshOffers } = useOffers();
  const { settings, loading: settingsLoading, refresh: refreshSettings } = useSettings();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshProducts(), refreshOffers(), refreshSettings()]);
    setRefreshing(false);
  }, [refreshProducts, refreshOffers, refreshSettings]);

  const categories = CATEGORIES.filter((c) => c !== 'All');
  const bannerOffers = offers.filter((o) => o.showOnBanner);
  const inStockCount = products.filter((p) => p.inStock).length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>{settings.store_name}</Text>
          <Text style={styles.headerSub}>{settings.address}</Text>
        </View>
        <TouchableOpacity style={styles.cartBtn} onPress={() => router.push('/cart')}>
          <Feather name="shopping-cart" size={22} color="#fff" />
          {totalItems > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{totalItems > 9 ? '9+' : totalItems}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1565C0" />}
      >
        {/* Hero Banner */}
        <LinearGradient colors={['#1565C0', '#1976D2', '#42A5F5']} style={styles.banner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <View style={styles.bannerLogo}>
            <Text style={styles.bannerLogoText}>KSM</Text>
          </View>
          <Text style={styles.bannerTitle}>{settings.store_name}</Text>
          <Text style={styles.bannerTagline}>{settings.tagline}</Text>
          <Text style={styles.bannerSub}>{settings.banner_subtitle}</Text>
          <TouchableOpacity style={styles.bannerBtn} onPress={() => router.push('/(tabs)/products')}>
            <Text style={styles.bannerBtnText}>Shop Now</Text>
            <Feather name="arrow-right" size={14} color="#1565C0" />
          </TouchableOpacity>
        </LinearGradient>

        {/* Active Offer Banners */}
        {bannerOffers.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.offerScroll} contentContainerStyle={styles.offerScrollContent}>
            {bannerOffers.map((offer) => (
              <TouchableOpacity
                key={offer.id}
                style={[styles.offerBanner, { backgroundColor: offer.bannerColor }]}
                onPress={() => router.push('/(tabs)/products')}
              >
                <Text style={styles.offerBannerBadge}>{offer.badgeText || '🎉 OFFER'}</Text>
                <Text style={styles.offerBannerTitle}>{offer.title}</Text>
                {!!offer.description && <Text style={styles.offerBannerDesc}>{offer.description}</Text>}
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Stats Strip */}
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{inStockCount}+</Text>
            <Text style={styles.statLabel}>Products</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{categories.length}</Text>
            <Text style={styles.statLabel}>Categories</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#2E7D32' }]}>Fast</Text>
            <Text style={styles.statLabel}>Delivery</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.qaCard} onPress={() => router.push('/(tabs)/products')}>
              <View style={[styles.qaIcon, { backgroundColor: '#E8F0FE' }]}>
                <Feather name="shopping-bag" size={22} color="#1565C0" />
              </View>
              <Text style={styles.qaTitle}>Shop Now</Text>
              <Text style={styles.qaSub}>Browse all products</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.qaCard} onPress={() => router.push('/cart')}>
              <View style={[styles.qaIcon, { backgroundColor: '#E8F5E9' }]}>
                <Feather name="shopping-cart" size={22} color="#2E7D32" />
              </View>
              <Text style={styles.qaTitle}>My Cart</Text>
              <Text style={styles.qaSub}>{totalItems > 0 ? `${totalItems} item${totalItems > 1 ? 's' : ''}` : 'Empty'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.qaCard} onPress={() => router.push('/(tabs)/contact')}>
              <View style={[styles.qaIcon, { backgroundColor: '#FCE4EC' }]}>
                <Feather name="phone" size={22} color="#AD1457" />
              </View>
              <Text style={styles.qaTitle}>Contact</Text>
              <Text style={styles.qaSub}>Call or WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Category Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <View style={styles.categoryGrid}>
            {categories.map((cat) => {
              const config = CATEGORY_CONFIG[cat];
              return (
                <TouchableOpacity
                  key={cat}
                  style={styles.catCard}
                  onPress={() => router.push({ pathname: '/(tabs)/products', params: { category: cat } })}
                >
                  <View style={[styles.catIcon, { backgroundColor: config.bg }]}>
                    <Feather name={config.icon as any} size={22} color={config.color} />
                  </View>
                  <Text style={styles.catLabel}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Store Hours Strip */}
        <View style={styles.hoursCard}>
          <Feather name="clock" size={16} color="#1565C0" />
          <View style={styles.hoursText}>
            <Text style={styles.hoursTitle}>Store Hours</Text>
            <Text style={styles.hoursDetail}>Mon–Sat: {settings.hours_weekday}</Text>
            <Text style={styles.hoursDetail}>Sunday: {settings.hours_sunday}</Text>
          </View>
          <TouchableOpacity onPress={() => Linking.openURL(settings.maps_url)}>
            <Feather name="map-pin" size={18} color="#1565C0" />
          </TouchableOpacity>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1565C0',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#fff' },
  headerSub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.75)', marginTop: 1 },
  cartBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 2, right: 2,
    backgroundColor: '#FF3D00',
    borderRadius: 8, minWidth: 16, height: 16,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
  },
  badgeText: { fontSize: 9, fontFamily: 'Inter_700Bold', color: '#fff' },
  banner: { margin: 16, borderRadius: 20, padding: 24 },
  bannerLogo: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  bannerLogoText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#fff' },
  bannerTitle: { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#fff', marginBottom: 4 },
  bannerTagline: { fontSize: 14, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.85)', marginBottom: 2 },
  bannerSub: { fontSize: 12, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.7)', marginBottom: 16 },
  bannerBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#fff', alignSelf: 'flex-start',
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
  },
  bannerBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#1565C0' },
  offerScroll: { marginBottom: 4 },
  offerScrollContent: { paddingHorizontal: 16, gap: 10 },
  offerBanner: {
    borderRadius: 14, padding: 14, minWidth: 200, maxWidth: 260,
  },
  offerBannerBadge: { fontSize: 11, fontFamily: 'Inter_700Bold', color: '#fff', marginBottom: 4 },
  offerBannerTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#fff', marginBottom: 2 },
  offerBannerDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.85)' },
  stats: {
    flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 8,
    borderRadius: 16, padding: 16, alignItems: 'center', justifyContent: 'space-around',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#1565C0' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#78909C', marginTop: 2 },
  statDivider: { width: 1, height: 36, backgroundColor: '#E0E0E0' },
  section: { paddingHorizontal: 16, marginTop: 16 },
  sectionTitle: { fontSize: 17, fontFamily: 'Inter_700Bold', color: '#1A1A2E', marginBottom: 12 },
  quickActions: { flexDirection: 'row', gap: 10 },
  qaCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 14, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  qaIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  qaTitle: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E', textAlign: 'center' },
  qaSub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#78909C', textAlign: 'center', marginTop: 2 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catCard: {
    width: '30%', backgroundColor: '#fff', borderRadius: 16, padding: 14, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  catIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  catLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', color: '#1A1A2E', textAlign: 'center' },
  hoursCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#E8F0FE', marginHorizontal: 16, marginTop: 16, borderRadius: 16, padding: 16,
  },
  hoursText: { flex: 1 },
  hoursTitle: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#1565C0', marginBottom: 3 },
  hoursDetail: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#1565C0' },
});
