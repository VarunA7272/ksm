import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAdmin } from '@/context/AdminContext';
import { useSettings } from '@/context/SettingsContext';

const FIELDS: Array<{ key: string; label: string; placeholder: string; multiline?: boolean }> = [
  { key: 'store_name',     label: 'Store Name',       placeholder: 'Khandelwal Super Mart' },
  { key: 'tagline',        label: 'Tagline',           placeholder: 'Your Neighbourhood Super Mart' },
  { key: 'banner_subtitle',label: 'Banner Subtitle',  placeholder: 'Fresh. Local. Trusted.' },
  { key: 'address',        label: 'Address',           placeholder: 'Jabalpur, Madhya Pradesh' },
  { key: 'phone',          label: 'Phone Number',      placeholder: '+917848827245' },
  { key: 'whatsapp',       label: 'WhatsApp Number',   placeholder: '+917848827245' },
  { key: 'hours_weekday',  label: 'Hours (Mon–Sat)',   placeholder: '9:00 AM – 9:00 PM' },
  { key: 'hours_sunday',   label: 'Hours (Sunday)',    placeholder: '10:00 AM – 7:00 PM' },
  { key: 'maps_url',       label: 'Google Maps URL',  placeholder: 'https://maps.google.com/...' },
  { key: 'admin_password', label: 'Admin Password',   placeholder: 'khandelwal@2024' },
];

export default function SettingsAdminScreen() {
  const { adminPassword } = useAdmin();
  const { settings, update, refresh } = useSettings();
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({ ...settings });
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await update(form, adminPassword);
      Alert.alert('Saved', 'Store settings updated successfully.');
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.infoCard}>
        <Feather name="info" size={14} color="#1565C0" />
        <Text style={styles.infoText}>
          Changes reflect immediately in the app. Pull to refresh on any screen to see updates.
        </Text>
      </View>

      <View style={styles.card}>
        {FIELDS.map((field, idx) => (
          <View key={field.key} style={idx > 0 ? styles.fieldSpacer : undefined}>
            <Text style={styles.label}>{field.label}</Text>
            <TextInput
              style={styles.input}
              value={form[field.key] ?? ''}
              onChangeText={(v) => setForm((prev) => ({ ...prev, [field.key]: v }))}
              placeholder={field.placeholder}
              placeholderTextColor="#B0BEC5"
              autoCapitalize={field.key === 'maps_url' || field.key.includes('password') ? 'none' : 'sentences'}
              secureTextEntry={field.key === 'admin_password'}
              multiline={field.multiline}
            />
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Feather name="save" size={18} color="#fff" />
            <Text style={styles.saveBtnText}>Save Changes</Text>
          </>
        )}
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  content: { padding: 16, gap: 14 },
  infoCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#E8F0FE', borderRadius: 12, padding: 12,
  },
  infoText: { flex: 1, fontSize: 12, fontFamily: 'Inter_400Regular', color: '#1565C0' },
  card: {
    backgroundColor: '#fff', borderRadius: 18, padding: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  fieldSpacer: { marginTop: 14 },
  label: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#546E7A', marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: '#E0E8FF', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, fontFamily: 'Inter_400Regular', color: '#1A1A2E', backgroundColor: '#FAFBFF',
  },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#1565C0', borderRadius: 16, paddingVertical: 16,
    shadowColor: '#1565C0', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10, elevation: 5,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#fff' },
});
