import { ThemedText } from '@/components/themed-text';
import { auth, db } from '@/firebaseConfig';
import { addDoc, collection, Timestamp } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

const CATEGORIES = ['Food', 'Transport', 'Load', 'School', 'Entertainment', 'Others'];
const CATEGORY_EMOJI: { [key: string]: string } = {
  Food: '🍔',
  Transport: '🚌',
  Load: '📱',
  School: '📚',
  Entertainment: '🎮',
  Others: '💼',
};

export default function AddExpenseScreen() {
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Food');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const amountInputRef = useRef<TextInput>(null);

  useEffect(() => {
    setTimeout(() => {
      amountInputRef.current?.focus();
    }, 100);
  }, []);

  const handleSave = async () => {
    setError('');

    if (!amount || amount.trim() === '') {
      setError('Amount is required');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid amount greater than 0');
      return;
    }

    if (!auth.currentUser) {
      setError('User not authenticated. Please log in again.');
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'expenses'), {
        userId: auth.currentUser.uid,
        amount: parsedAmount,
        category: selectedCategory,
        notes: notes.trim(),
        createdAt: Timestamp.now(),
      });

      setAmount('');
      setSelectedCategory('Food');
      setNotes('');
      setError('');
      Alert.alert('Success', 'Expense saved!', [
        {
          text: 'OK',
          onPress: () => amountInputRef.current?.focus(),
        },
      ]);
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to save expense. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
      <ThemedText style={styles.title}>Add Expense</ThemedText>
      <ThemedText style={styles.subtitle}>What did you spend on?</ThemedText>

      {/* Amount Input */}
      <View style={styles.amountSection}>
        <ThemedText style={styles.amountCurrency}>₱</ThemedText>
        <TextInput
          ref={amountInputRef}
          style={styles.amountInput}
          placeholder="0"
          placeholderTextColor="#9CA3AF"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />
      </View>

      {/* Category Selector */}
      <View style={styles.section}>
        <ThemedText style={styles.label}>Category</ThemedText>
        <View style={styles.categoriesRow}>
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryPill,
                selectedCategory === category && styles.categoryPillActive,
              ]}
              onPress={() => setSelectedCategory(category)}
              activeOpacity={0.75}
            >
              <ThemedText style={styles.categoryEmoji}>
                {CATEGORY_EMOJI[category]}
              </ThemedText>
              <ThemedText
                style={[
                  styles.categoryText,
                  selectedCategory === category && styles.categoryTextActive,
                ]}
              >
                {category}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Notes Input */}
      <View style={styles.section}>
        <ThemedText style={styles.label}>Notes (Optional)</ThemedText>
        <TextInput
          style={styles.notesInput}
          placeholder="Add a note..."
          placeholderTextColor="#9CA3AF"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={4}
        />
      </View>

      {/* Error Message */}
      {error ? (
        <View style={styles.errorContainer}>
          <ThemedText style={styles.errorText}>{error}</ThemedText>
        </View>
      ) : null}

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.button, loading && styles.disabled]}
        onPress={handleSave}
        disabled={loading}
        activeOpacity={0.75}
      >
        <ThemedText style={styles.buttonText}>
          {loading ? 'Saving...' : 'Save Expense'}
        </ThemedText>
      </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1C2E',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginTop: 12,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#A0AEC0',
    marginBottom: 28,
  },
  amountSection: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderBottomWidth: 2,
    borderBottomColor: '#7C3AED',
    paddingBottom: 12,
    marginBottom: 32,
  },
  amountCurrency: {
    fontSize: 44,
    fontWeight: '800',
    color: '#7C3AED',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 44,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -1,
    padding: 0,
  },
  section: {
    marginBottom: 28,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A0AEC0',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#2A2A3E',
    borderWidth: 1.5,
    borderColor: 'rgba(160, 174, 192, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryPillActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
    shadowColor: '#7C3AED',
    shadowOpacity: 0.3,
    elevation: 8,
  },
  categoryEmoji: {
    fontSize: 18,
    marginRight: 8,
    lineHeight: 22,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#A0AEC0',
  },
  categoryTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  notesInput: {
    backgroundColor: '#2A2A3E',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    padding: 16,
    fontSize: 15,
    color: '#FFFFFF',
    height: 110,
    textAlignVertical: 'top',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  button: {
    backgroundColor: '#7C3AED',
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 40,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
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
  errorContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
});
