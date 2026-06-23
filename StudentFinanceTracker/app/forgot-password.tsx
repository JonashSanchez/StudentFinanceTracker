import { ThemedText } from '@/components/themed-text';
import { auth } from '@/firebaseConfig';
import { useRouter } from 'expo-router';
import { sendPasswordResetEmail } from 'firebase/auth';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, SafeAreaView, StatusBar, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSendResetEmail = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      Alert.alert(
        'Success',
        'Password reset email sent! Check your inbox for instructions.',
        [
          {
            text: 'Back to Login',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        Alert.alert('Error', 'No account found with this email address');
      } else {
        Alert.alert('Error', error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const goBackToLogin = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1C1C2E" />
      <View style={styles.gradient}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          {/* Header Section */}
          <View style={styles.headerSection}>
            <TouchableOpacity onPress={goBackToLogin} style={styles.backButton}>
              <ThemedText style={styles.backArrow}>←</ThemedText>
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <ThemedText style={styles.emoji}>🔐</ThemedText>
              <ThemedText style={styles.title}>Reset Password</ThemedText>
              <ThemedText style={styles.subtitle}>We'll send you instructions to reset your password</ThemedText>
            </View>
          </View>

          {/* Form Section */}
          <View style={styles.formCard}>
            <View style={styles.cardContent}>
              <ThemedText style={styles.label}>Email Address</ThemedText>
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
                editable={!loading}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
              />

              <ThemedText style={styles.helperText}>
                Enter the email address associated with your MoneyMogger account
              </ThemedText>

              <TouchableOpacity
                style={[styles.button, loading && styles.disabled]}
                onPress={handleSendResetEmail}
                disabled={loading}
                activeOpacity={0.75}
              >
                <ThemedText style={styles.buttonText}>
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity onPress={goBackToLogin} activeOpacity={0.75}>
                <ThemedText style={styles.backLink}>← Back to Login</ThemedText>
              </TouchableOpacity>
            </View>
          </View>

          {/* Info Card */}
          <View style={styles.infoCard}>
            <ThemedText style={styles.infoEmoji}>ℹ️</ThemedText>
            <ThemedText style={styles.infoTitle}>Need Help?</ThemedText>
            <ThemedText style={styles.infoText}>
              Check your email (including spam folder) for the password reset link. The link will expire in 24 hours.
            </ThemedText>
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
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  headerSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  backArrow: {
    fontSize: 24,
    color: '#7C3AED',
    fontWeight: '700',
  },
  headerContent: {
    alignItems: 'center',
  },
  emoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#A0AEC0',
    textAlign: 'center',
    lineHeight: 20,
  },
  formCard: {
    flex: 0,
    paddingHorizontal: 16,
    paddingVertical: 20,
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
  helperText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 24,
    lineHeight: 16,
    fontStyle: 'italic',
  },
  button: {
    backgroundColor: '#7C3AED',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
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
  backLink: {
    fontSize: 14,
    color: '#A0AEC0',
    textAlign: 'center',
    marginTop: 18,
  },
  infoCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    backgroundColor: 'rgba(124, 58, 237, 0.15)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.3)',
  },
  infoEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#7C3AED',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#A0AEC0',
    lineHeight: 18,
  },
});
