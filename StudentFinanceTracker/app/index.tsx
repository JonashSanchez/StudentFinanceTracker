import { ThemedText } from '@/components/themed-text';
import { auth } from '@/firebaseConfig';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, SafeAreaView, StatusBar, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      Alert.alert('Login Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const goToRegister = () => {
    router.push('/register');
  };

  const goToForgotPassword = () => {
    router.push('/forgot-password');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1C1C2E" />
      <View style={styles.gradient}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
        
        {/* Top Section */}
        <View style={styles.topSection}>
          <View style={styles.logoArea}>
            <Image
              source={require('@/assets/images/moneymogger-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <ThemedText style={styles.appName}>MoneyMogger</ThemedText>
            <ThemedText style={styles.subtitle}>aura farming</ThemedText>
          </View>
        </View>

        {/* Bottom Card Section */}
        <View style={styles.bottomCard}>
          <View style={styles.cardContent}>
          <ThemedText style={styles.label}>Email</ThemedText>
          <TextInput
            style={[
              styles.input,
              emailFocused && styles.inputFocused,
            ]}
            placeholder="you@example.com"
            placeholderTextColor="#9CA3AF"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            onFocus={() => setEmailFocused(true)}
            onBlur={() => setEmailFocused(false)}
          />

          <ThemedText style={styles.label}>Password</ThemedText>
          <TextInput
            style={[
              styles.input,
              passwordFocused && styles.inputFocused,
            ]}
            placeholder="••••••••"
            placeholderTextColor="#9CA3AF"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            onFocus={() => setPasswordFocused(true)}
            onBlur={() => setPasswordFocused(false)}
          />

          <TouchableOpacity onPress={goToForgotPassword} activeOpacity={0.75} style={styles.forgotPasswordContainer}>
            <ThemedText style={styles.forgotPasswordLink}>Forgot password?</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, loading && styles.disabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.75}
          >
            <ThemedText style={styles.buttonText}>
              {loading ? 'Logging in...' : 'Log In'}
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity onPress={goToRegister} activeOpacity={0.75}>
            <ThemedText style={styles.registerLink}>
              New here? Create account →
            </ThemedText>
          </TouchableOpacity>
          </View>
        </View>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#1C1C2E',
  },
  gradient: {
    flex: 1,
    backgroundColor: '#1C1C2E',
  },
  topSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoArea: {
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 16,
    borderRadius: 20,
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 8,
    lineHeight: 44,
  },
  subtitle: {
    fontSize: 16,
    color: '#A0AEC0',
    fontStyle: 'italic',
  },
  bottomCard: {
    flex: 0,
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 24,
  },
  cardContent: {
    backgroundColor: '#2A2A3E',
    borderRadius: 28,
    padding: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A0AEC0',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 16,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#2A2A3E',
    borderWidth: 1.5,
    borderColor: 'rgba(160, 174, 192, 0.2)',
    borderRadius: 16,
    padding: 16,
    fontSize: 15,
    color: '#FFFFFF',
    marginBottom: 12,
  },
  inputFocused: {
    borderWidth: 2,
    borderColor: '#7C3AED',
    backgroundColor: '#2A2A3E',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  button: {
    backgroundColor: '#7C3AED',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  disabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  registerLink: {
    fontSize: 14,
    color: '#A0AEC0',
    textAlign: 'center',
    marginTop: 18,
    lineHeight: 18,
  },
  forgotPasswordContainer: {
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  forgotPasswordLink: {
    fontSize: 13,
    color: '#7C3AED',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
