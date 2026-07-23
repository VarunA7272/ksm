import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAdmin } from '@/context/AdminContext';

export default function AdminLoginScreen() {
  const { login } = useAdmin();
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === 'web' ? 44 : insets.top;

  const handleLogin = () => {
    if (!password.trim()) {
      Alert.alert('Required', 'Please enter the admin password');
      return;
    }
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => {
      const ok = login(password);
      setLoading(false);
      if (ok) {
        router.replace('/admin/dashboard');
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Incorrect Password', 'Please check the admin password and try again.');
        setPassword('');
      }
    }, 400);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.topBar, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#1565C0" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.logoWrap}>
          <View style={styles.logoCircle}>
            <Feather name="lock" size={32} color="#1565C0" />
          </View>
          <Text style={styles.title}>Admin Portal</Text>
          <Text style={styles.subtitle}>Khandelwal Super Mart</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Admin Password</Text>
          <View style={styles.inputWrap}>
            <Feather name="lock" size={18} color="#90A4AE" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Enter password"
              placeholderTextColor="#90A4AE"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPw}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPw(!showPw)} hitSlop={8}>
              <Feather name={showPw ? 'eye-off' : 'eye'} size={18} color="#90A4AE" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <Text style={styles.loginBtnText}>Verifying...</Text>
            ) : (
              <>
                <Text style={styles.loginBtnText}>Login to Admin</Text>
                <Feather name="arrow-right" size={18} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.note}>
          Admin access is restricted to store management only.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  topBar: { paddingHorizontal: 16, paddingBottom: 8 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#E8F0FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  logoWrap: { alignItems: 'center', marginBottom: 40 },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F0FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#D0DFFF',
  },
  title: { fontSize: 26, fontFamily: 'Inter_700Bold', color: '#1A1A2E', marginBottom: 4 },
  subtitle: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#78909C' },
  form: { gap: 0 },
  label: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#1A1A2E', marginBottom: 8 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#D0DFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: '#1A1A2E',
    padding: 0,
  },
  loginBtn: {
    backgroundColor: '#1565C0',
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loginBtnDisabled: { opacity: 0.7 },
  loginBtnText: { color: '#fff', fontSize: 16, fontFamily: 'Inter_700Bold' },
  note: {
    textAlign: 'center',
    marginTop: 32,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#90A4AE',
  },
});
