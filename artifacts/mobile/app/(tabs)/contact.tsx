import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Header from '@/components/Header';

const PHONE = '+917848827245';
const WHATSAPP_URL = `https://wa.me/${PHONE}`;
const MAPS_URL = 'https://maps.google.com/?q=Khandelwal+Super+Mart+Jabalpur';

interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
  onPress?: () => void;
  color?: string;
}

function InfoRow({ icon, label, value, onPress, color = '#1A1A2E' }: InfoRowProps) {
  const Wrapper: any = onPress ? TouchableOpacity : View;
  return (
    <Wrapper
      style={styles.infoRow}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.infoIconWrap}>
        <Feather name={icon as any} size={20} color="#1565C0" />
      </View>
      <View style={styles.infoTextWrap}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoValue, { color }]}>{value}</Text>
      </View>
      {onPress && <Feather name="chevron-right" size={18} color="#B0BEC5" />}
    </Wrapper>
  );
}

export default function ContactScreen() {
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'web' ? 100 : insets.bottom + 68;

  const callPhone = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`tel:${PHONE}`);
  };

  const openWhatsApp = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(WHATSAPP_URL);
  };

  const openMaps = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(MAPS_URL);
  };

  return (
    <View style={styles.container}>
      <Header title="Contact Us" showCart />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad }}
      >
        {/* Store Card */}
        <View style={styles.storeCard}>
          <View style={styles.storeLogo}>
            <Text style={styles.storeLogoText}>KSM</Text>
          </View>
          <Text style={styles.storeName}>Khandelwal Super Mart</Text>
          <Text style={styles.storeTagline}>Your Neighbourhood Super Mart</Text>
        </View>

        {/* Info section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Store Information</Text>

          <InfoRow
            icon="map-pin"
            label="Address"
            value="Khandelwal Super Mart, Jabalpur, Madhya Pradesh"
            onPress={openMaps}
            color="#1565C0"
          />
          <View style={styles.divider} />
          <InfoRow
            icon="phone"
            label="Phone"
            value={PHONE}
            onPress={callPhone}
            color="#1565C0"
          />
          <View style={styles.divider} />
          <InfoRow
            icon="clock"
            label="Store Hours"
            value={'Mon – Sat: 8:00 AM – 9:00 PM\nSunday: 9:00 AM – 7:00 PM'}
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsCard}>
          <Text style={styles.cardTitle}>Get in Touch</Text>

          <TouchableOpacity style={styles.actionBtn} onPress={callPhone} activeOpacity={0.85}>
            <View style={[styles.actionIcon, { backgroundColor: '#E8F0FE' }]}>
              <Feather name="phone-call" size={20} color="#1565C0" />
            </View>
            <View style={styles.actionText}>
              <Text style={styles.actionTitle}>Call Us</Text>
              <Text style={styles.actionSub}>Tap to call directly</Text>
            </View>
            <Feather name="chevron-right" size={18} color="#B0BEC5" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.actionBtn} onPress={openWhatsApp} activeOpacity={0.85}>
            <View style={[styles.actionIcon, { backgroundColor: '#E8F5E9' }]}>
              <Feather name="message-circle" size={20} color="#25D366" />
            </View>
            <View style={styles.actionText}>
              <Text style={styles.actionTitle}>WhatsApp</Text>
              <Text style={styles.actionSub}>Chat with us on WhatsApp</Text>
            </View>
            <Feather name="chevron-right" size={18} color="#B0BEC5" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.actionBtn} onPress={openMaps} activeOpacity={0.85}>
            <View style={[styles.actionIcon, { backgroundColor: '#FCE4EC' }]}>
              <Feather name="map" size={20} color="#AD1457" />
            </View>
            <View style={styles.actionText}>
              <Text style={styles.actionTitle}>Get Directions</Text>
              <Text style={styles.actionSub}>Open in Google Maps</Text>
            </View>
            <Feather name="chevron-right" size={18} color="#B0BEC5" />
          </TouchableOpacity>
        </View>

        {/* WhatsApp CTA */}
        <TouchableOpacity style={styles.waCta} onPress={openWhatsApp} activeOpacity={0.85}>
          <Feather name="message-circle" size={22} color="#fff" />
          <Text style={styles.waCtaText}>Order on WhatsApp</Text>
        </TouchableOpacity>

        {/* Admin link */}
        <TouchableOpacity
          style={styles.adminLink}
          onPress={() => router.push('/admin')}
          activeOpacity={0.6}
        >
          <Feather name="settings" size={13} color="#B0BEC5" />
          <Text style={styles.adminLinkText}>Admin Portal</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  storeCard: {
    backgroundColor: '#1565C0',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  storeLogo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  storeLogoText: { color: '#fff', fontSize: 20, fontFamily: 'Inter_700Bold' },
  storeName: { color: '#fff', fontSize: 20, fontFamily: 'Inter_700Bold', marginBottom: 4 },
  storeTagline: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontFamily: 'Inter_400Regular' },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  actionsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#1A1A2E',
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  infoIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E8F0FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoTextWrap: { flex: 1 },
  infoLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#78909C', marginBottom: 2 },
  infoValue: { fontSize: 14, fontFamily: 'Inter_500Medium', lineHeight: 20 },
  divider: { height: 1, backgroundColor: '#F0F4FF', marginVertical: 2 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  actionText: { flex: 1 },
  actionTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E' },
  actionSub: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#78909C', marginTop: 2 },
  waCta: {
    backgroundColor: '#25D366',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  waCtaText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  adminLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 20,
    marginBottom: 4,
    opacity: 0.6,
  },
  adminLinkText: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#90A4AE' },
});
