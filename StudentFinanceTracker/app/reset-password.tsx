import { ThemedText } from '@/components/themed-text';
import { auth } from '@/firebaseConfig';
import { useRouter } from 'expo-router';
import { confirmPasswordReset } from 'firebase/auth';
import React, { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, SafeAreaView, StatusBar, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

interface PasswordStrength {
  level: 'weak' | 'fair' | 'good' | 'strong';
  color: string;
  text: string;
}

const getPasswordStrength = (password: string): PasswordStrength => {
  if (password.length === 0) return { level: 'weak', color: '#EF4444', text: 'No password' };
  
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;

  if (score <= 1) return { level: 'weak', color: '#EF4444', text: 'Weak' };
  if (score <= 2) return { level: 'fair', color: '#F97316', text: 'Fair' };
  if (score <= 3) return { level: 'good', color: '#EAB308', text: 'Good' };
  return { level: 'strong', color: '#22C55E', text: 'Strong' };
};

export default function ChangePasswordScreen() {
  const [oobCode, setOobCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [confirmPasswordFocused, setConfirmPasswordFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Extract the code from URL if available
  React.useEffect(() => {
    // In a real app, this would come from the deep link/URL
    // For now, we'll get it from the email link
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('oobCode');
    if (code) {
      setOobCode(code);
    }
  }, []);

  const passwordStrength = getPasswordStrength(newPassword);

  const validateForm = () => {
    if (!newPassword) {
      Alert.alert('Error', 'Please enter a new password');
      return false;
    }
    if (newPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters long');
      return false;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }
    if (passwordStrength.level === 'weak') {
      Alert.alert('Error', 'Password is too weak. Please use a stronger password with uppercase, lowercase, numbers, and special characters');
      return false;
    }
    return true;
  };

  const handleChangePassword = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Use Firebase's confirmPasswordReset if oobCode is available
      if (oobCode) {
        await confirmPasswordReset(auth, oobCode, newPassword);
      } else {
        // Alternative: if user is already authenticated
        if (auth.currentUser) {
          const { updatePassword } = await import('firebase/auth');
          await updatePassword(auth.currentUser, newPassword);
        } else {
          throw new Error('Unable to verify reset link. Please request a new one.');
        }
      }

      Alert.alert(
        'Success',
        'Your password has been changed successfully!',
        [
          {
            text: 'Back to Login',
            onPress: () => router.push('/'),
          },
        ]
      );
    } catch (error: any) {
      if (error.code === 'auth/expired-action-code') {
        Alert.alert('Error', 'Password reset link has expired. Please request a new one.');
      } else if (error.code === 'auth/invalid-action-code') {
        Alert.alert('Error', 'Invalid reset link. Please request a new one.');
      } else {
        Alert.alert('Error', error.message || 'Failed to change password');
      }
    } finally {
      setLoading(false);
    }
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
            <View style={styles.headerContent}>
              <Image
                source={require('@/assets/images/moneymogger-logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              <ThemedText style={styles.title}>MoneyMogger</ThemedText>
              <ThemedText style={styles.subtitle}>Create New Password</ThemedText>
              <ThemedText style={styles.description}>Secure your financial aura with a strong password</ThemedText>
            </View>
          </View>

          {/* Form Section */}
          <View style={styles.formCard}>
            <View style={styles.cardContent}>
              {/* New Password */}
              <ThemedText style={styles.label}>New Password</ThemedText>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={[
                    styles.input,
                    styles.passwordInput,
                    passwordFocused && styles.inputFocused,
                  ]}
                  placeholder="••••••••"
                  placeholderTextColor="#9CA3AF"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showPassword}
                  editable={!loading}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <ThemedText style={styles.eyeIcon}>
                    {showPassword ? '👁' : '👁‍🗨'}
                  </ThemedText>
                </TouchableOpacity>
              </View>

              {/* Password Strength Indicator */}
              {newPassword.length > 0 && (
                <View style={styles.strengthContainer}>
                  <View style={styles.strengthBars}>
                    <View style={[
                      styles.strengthBar,
                      { backgroundColor: passwordStrength.color, opacity: passwordStrength.level === 'weak' || passwordStrength.level === 'fair' || passwordStrength.level === 'good' || passwordStrength.level === 'strong' ? 1 : 0.3 }
                    ]} />
                    <View style={[
                      styles.strengthBar,
                      { backgroundColor: passwordStrength.color, opacity: passwordStrength.level === 'fair' || passwordStrength.level === 'good' || passwordStrength.level === 'strong' ? 1 : 0.3 }
                    ]} />
                    <View style={[
                      styles.strengthBar,
                      { backgroundColor: passwordStrength.color, opacity: passwordStrength.level === 'good' || passwordStrength.level === 'strong' ? 1 : 0.3 }
                    ]} />
                    <View style={[
                      styles.strengthBar,
                      { backgroundColor: passwordStrength.color, opacity: passwordStrength.level === 'strong' ? 1 : 0.3 }
                    ]} />
                  </View>
                  <ThemedText style={[styles.strengthText, { color: passwordStrength.color }]}>
                    {passwordStrength.text}
                  </ThemedText>
                </View>
              )}

              <ThemedText style={styles.helperText}>
                • At least 8 characters
                {'\n'}• Mix of uppercase and lowercase letters
                {'\n'}• Include numbers and special characters
              </ThemedText>

              {/* Confirm Password */}
              <ThemedText style={[styles.label, { marginTop: 20 }]}>Confirm Password</ThemedText>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={[
                    styles.input,
                    styles.passwordInput,
                    confirmPasswordFocused && styles.inputFocused,
                  ]}
                  placeholder="••••••••"
                  placeholderTextColor="#9CA3AF"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  editable={!loading}
                  onFocus={() => setConfirmPasswordFocused(true)}
                  onBlur={() => setConfirmPasswordFocused(false)}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <ThemedText style={styles.eyeIcon}>
                    {showConfirmPassword ? '👁' : '👁‍🗨'}
                  </ThemedText>
                </TouchableOpacity>
              </View>

              {/* Password Match Indicator */}
              {confirmPassword.length > 0 && (
                <View style={styles.matchContainer}>
                  <ThemedText style={[
                    styles.matchText,
                    { color: newPassword === confirmPassword ? '#22C55E' : '#EF4444' }
                  ]}>
                    {newPassword === confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                  </ThemedText>
                </View>
              )}

              <TouchableOpacity
                style={[styles.button, loading && styles.disabled]}
                onPress={handleChangePassword}
                disabled={loading}
                activeOpacity={0.75}
              >
                <ThemedText style={styles.buttonText}>
                  {loading ? 'Updating...' : 'Update Password'}
                </ThemedText>
              </TouchableOpacity>
            </View>
          </View>

          {/* Security Tip */}
          <View style={styles.infoCard}>
            <ThemedText style={styles.infoEmoji}>🛡️</ThemedText>
            <ThemedText style={styles.infoTitle}>Security Tip</ThemedText>
            <ThemedText style={styles.infoText}>
              Use a unique password that you don't use for other accounts. Avoid personal information like birthdays or names.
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
  headerContent: {
    alignItems: 'center',
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 16,
    borderRadius: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#A0AEC0',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: '#7C3AED',
    textAlign: 'center',
    lineHeight: 18,
    fontStyle: 'italic',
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
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  input: {
    flex: 1,
    backgroundColor: '#2A2A3E',
    borderWidth: 1.5,
    borderColor: 'rgba(160, 174, 192, 0.2)',
    borderRadius: 16,
    padding: 16,
    fontSize: 15,
    color: '#FFFFFF',
  },
  passwordInput: {
    paddingRight: 50,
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
  eyeButton: {
    position: 'absolute',
    right: 16,
    padding: 8,
  },
  eyeIcon: {
    fontSize: 18,
  },
  strengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 4,
    flex: 1,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthText: {
    fontSize: 12,
    fontWeight: '700',
  },
  helperText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 24,
    lineHeight: 18,
  },
  matchContainer: {
    marginBottom: 20,
  },
  matchText: {
    fontSize: 12,
    fontWeight: '600',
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
    marginTop: 8,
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
