import { AngledTabs } from '@/components/angled-tabs';
import { ThemedText } from '@/components/themed-text';
import { auth, db } from '@/firebaseConfig';
import { useFocusEffect, useRouter } from 'expo-router';
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import React, { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';

const CATEGORY_EMOJI: { [key: string]: string } = {
  Food: '🍔',
  Transport: '🚌',
  Load: '📱',
  School: '📚',
  Entertainment: '🎮',
  Others: '💼',
};

interface Expense {
  id: string;
  amount: number;
  category: string;
  notes: string;
  createdAt: Timestamp;
}

const CATEGORIES = ['All', 'Food', 'Transport', 'Load', 'School', 'Entertainment', 'Others'];

export default function HistoryScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  useFocusEffect(
    React.useCallback(() => {
      loadExpenses();
    }, [])
  );

  const loadExpenses = async () => {
    if (!auth.currentUser) {
      console.log('No user logged in');
      return;
    }

    setLoading(true);
    try {
      const expensesRef = collection(db, 'expenses');
      const q = query(
        expensesRef,
        where('userId', '==', auth.currentUser.uid)
      );

      const snapshot = await getDocs(q);
      console.log('History loaded expenses:', snapshot.size);
      console.log('Current user:', auth.currentUser.uid);
      
      const expensesList: Expense[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        console.log('Expense doc:', data);
        return {
          id: doc.id,
          ...data,
        } as Expense;
      });

      // Sort by createdAt descending (newest first)
      expensesList.sort((a, b) => {
        const timeA = a.createdAt.toDate().getTime();
        const timeB = b.createdAt.toDate().getTime();
        return timeB - timeA;
      });

      console.log('Final expenses list:', expensesList);
      setExpenses(expensesList);
    } catch (error) {
      console.error('Error loading expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadExpenses();
    setRefreshing(false);
  };

  const filteredExpenses = selectedFilter === 'All'
    ? expenses
    : expenses.filter((exp) => exp.category === selectedFilter);

  const totalSpent = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const handleExpenseTap = (expenseId: string) => {
    router.push(`/edit/${expenseId}`);
  };

  const renderExpenseItem = ({ item }: { item: Expense }) => (
    <TouchableOpacity
      style={styles.expenseCard}
      onPress={() => handleExpenseTap(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.expenseLeft}>
        <View style={styles.categoryBadge}>
          <ThemedText style={styles.categoryEmoji}>
            {CATEGORY_EMOJI[item.category] || '💼'}
          </ThemedText>
        </View>
        <View style={styles.expenseDetails}>
          <ThemedText style={styles.expenseCategory}>{item.category}</ThemedText>
          <ThemedText style={styles.expenseNotes}>{item.notes || 'No notes'}</ThemedText>
          <ThemedText style={styles.expenseDate}>
            {new Date(item.createdAt.toDate()).toLocaleDateString('en-PH')}
          </ThemedText>
        </View>
      </View>
      <ThemedText style={styles.expenseAmount}>₱{item.amount.toFixed(2)}</ThemedText>
    </TouchableOpacity>
  );

  return (
    <View style={styles.gradient}>
      <View style={styles.container}>
      <ThemedText style={styles.title}>History</ThemedText>
      <ThemedText style={styles.subtitle}>You spent ₱{totalSpent.toFixed(2)} in total</ThemedText>

      {/* Angled Tab Navigation */}
      <AngledTabs
        tabs={CATEGORIES}
        selectedTab={selectedFilter}
        onTabPress={setSelectedFilter}
      />

      {/* Expenses List */}
      {filteredExpenses.length > 0 ? (
        <FlatList
          data={filteredExpenses}
          renderItem={renderExpenseItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={true}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      ) : (
        <View style={styles.emptyState}>
          <ThemedText style={styles.emptyEmoji}>💸</ThemedText>
          <ThemedText style={styles.emptyTitle}>No expenses yet</ThemedText>
          <ThemedText style={styles.emptySubtext}>Tap Add to record your first expense</ThemedText>
        </View>
      )}
      </View>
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
    paddingTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 4,
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 14,
    color: '#A0AEC0',
    marginBottom: 16,
    lineHeight: 18,
  },
  listContent: {
    paddingBottom: 40,
  },
  expenseCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2A2A3E',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
    borderLeftWidth: 5,
    borderLeftColor: '#7C3AED',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  expenseLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  categoryBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(124, 58, 237, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryEmoji: {
    fontSize: 22,
    lineHeight: 26,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseCategory: {
    fontWeight: '700',
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 2,
    lineHeight: 18,
  },
  expenseNotes: {
    fontSize: 12,
    color: '#A0AEC0',
    marginBottom: 4,
  },
  expenseDate: {
    fontSize: 11,
    color: '#A0AEC0',
    fontWeight: '500',
  },
  expenseAmount: {
    fontWeight: '700',
    color: '#7C3AED',
    lineHeight: 20,
    fontSize: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#A0AEC0',
    textAlign: 'center',
  },
});
