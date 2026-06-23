import { ThemedText } from '@/components/themed-text';
import { db } from '@/firebaseConfig';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { deleteDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

interface Expense {
  id: string;
  amount: number;
  category: string;
  notes: string;
}

export default function EditExpenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [expense, setExpense] = useState<Expense | null>(null);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadExpense();
  }, [id]);

  const loadExpense = async () => {
    if (!id) return;

    try {
      const docRef = doc(db, 'expenses', id as string);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as Expense;
        setExpense(data);
        setAmount(data.amount.toString());
        setNotes(data.notes || '');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleSaveChanges = async () => {
    if (!id || !amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      const docRef = doc(db, 'expenses', id as string);
      await updateDoc(docRef, {
        amount: parseFloat(amount),
        notes: notes || '',
      });

      Alert.alert('Success', 'Updated!');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this expense?',
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Delete',
          onPress: async () => {
            await performDelete();
          },
        },
      ]
    );
  };

  const performDelete = async () => {
    if (!id) return;

    setDeleting(true);
    try {
      const docRef = doc(db, 'expenses', id as string);
      await deleteDoc(docRef);

      Alert.alert('Success', 'Expense deleted');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setDeleting(false);
    }
  };

  if (!expense) {
    return (
      <View style={styles.gradient}>
        <View style={styles.container}>
          <ThemedText style={styles.loadingText}>Loading...</ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.gradient}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <ThemedText style={styles.label}>Category</ThemedText>
          <ThemedText style={styles.category}>{expense.category}</ThemedText>
        </View>

      <View style={styles.section}>
        <ThemedText style={styles.label}>Amount (₱)</ThemedText>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor="#9CA3AF"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />
      </View>

      <View style={styles.section}>
        <ThemedText style={styles.label}>Notes</ThemedText>
        <TextInput
          style={styles.notesInput}
          placeholder="Add notes..."
          placeholderTextColor="#9CA3AF"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={4}
        />
      </View>

      <TouchableOpacity
        style={[styles.button, styles.primaryButton, loading && styles.disabled]}
        onPress={handleSaveChanges}
        disabled={loading}
      >
        <ThemedText style={styles.buttonText}>
          {loading ? 'Saving...' : 'Save Changes'}
        </ThemedText>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.dangerButton, deleting && styles.disabled]}
        onPress={handleDelete}
        disabled={deleting}
      >
        <ThemedText style={styles.buttonText}>
          {deleting ? 'Deleting...' : 'Delete Expense'}
        </ThemedText>
      </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    backgroundColor: '#1C1C2E',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#A0AEC0',
    textAlign: 'center',
    marginTop: 40,
  },
  section: {
    marginBottom: 24,
    backgroundColor: '#2D2D45',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  label: {
    fontWeight: '700',
    marginBottom: 10,
    fontSize: 12,
    color: '#A0AEC0',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  category: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#7C3AED',
    color: '#FFFFFF',
    borderRadius: 14,
    fontWeight: '700',
    overflow: 'hidden',
  },
  input: {
    borderWidth: 1,
    borderColor: '#4A4A62',
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: '#FFFFFF',
    backgroundColor: '#3A3A52',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#4A4A62',
    borderRadius: 14,
    padding: 14,
    height: 100,
    textAlignVertical: 'top',
    fontSize: 15,
    color: '#FFFFFF',
    backgroundColor: '#3A3A52',
  },
  button: {
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
    marginVertical: 10,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryButton: {
    backgroundColor: '#7C3AED',
  },
  dangerButton: {
    backgroundColor: '#EF4444',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  disabled: {
    opacity: 0.6,
  },
});
