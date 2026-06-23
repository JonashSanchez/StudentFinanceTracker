import { ThemedText } from '@/components/themed-text';
import { auth, db } from '@/firebaseConfig';
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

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

export default function DashboardScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [todayTotal, setTodayTotal] = useState(0);
  const [weekTotal, setWeekTotal] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState('');
  const [greeting, setGreeting] = useState('Good morning');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');

    if (auth.currentUser?.email) {
      setUserName(auth.currentUser.email.split('@')[0]);
    }
    loadExpenses();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadExpenses();
    setRefreshing(false);
  };

  const loadExpenses = async () => {
    if (!auth.currentUser) return;

    try {
      const expensesRef = collection(db, 'expenses');
      const q = query(
        expensesRef,
        where('userId', '==', auth.currentUser.uid)
      );

      const snapshot = await getDocs(q);
      const expensesList: Expense[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      } as Expense));

      // Sort by createdAt descending (newest first)
      expensesList.sort((a, b) => {
        const timeA = a.createdAt.toDate().getTime();
        const timeB = b.createdAt.toDate().getTime();
        return timeB - timeA;
      });

      setExpenses(expensesList);
      calculateTotals(expensesList);
    } catch (error) {
      console.error('Error loading expenses:', error);
    }
  };

  const calculateTotals = (expensesList: Expense[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    let today_total = 0;
    let week_total = 0;
    let transactionCount = 0;

    expensesList.forEach((expense) => {
      const expenseDate = expense.createdAt.toDate();
      const expenseDay = new Date(
        expenseDate.getFullYear(),
        expenseDate.getMonth(),
        expenseDate.getDate()
      );

      if (expenseDay.getTime() === today.getTime()) {
        today_total += expense.amount;
      }

      if (expenseDate >= weekAgo) {
        week_total += expense.amount;
        transactionCount += 1;
      }
    });

    setTodayTotal(today_total);
    setWeekTotal(week_total);
  };


  const recentExpenses = expenses.slice(0, 5);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
      {/* Header Section */}
      <View style={styles.header}>
        <ThemedText style={styles.greetingSmall}>{greeting}</ThemedText>
        <ThemedText style={styles.greetingName}>{userName}</ThemedText>
      </View>

      {/* Main Balance Card */}
      <View style={styles.mainCard}>
        <View style={styles.circleDecor1} />
        <View style={styles.circleDecor2} />
        
        <ThemedText style={styles.balanceLabel}>Total Spent This Week</ThemedText>
        <ThemedText style={styles.balanceAmount}>₱{weekTotal.toFixed(2)}</ThemedText>
        
        <View style={styles.balanceDivider} />
        
        <View style={styles.balanceFooter}>
          <View>
            <ThemedText style={styles.balanceFooterLabel}>Today</ThemedText>
            <ThemedText style={styles.balanceFooterAmount}>₱{todayTotal.toFixed(2)}</ThemedText>
          </View>
          <View>
            <ThemedText style={styles.balanceFooterLabel}>Transactions</ThemedText>
            <ThemedText style={styles.balanceFooterAmount}>{expenses.slice(0, 5).length}</ThemedText>
          </View>
        </View>
      </View>

      {/* Recent Expenses Section */}
      <View style={styles.section}>
        <ThemedText style={styles.sectionHeader}>Recent Expenses</ThemedText>
        {recentExpenses.length > 0 ? (
          recentExpenses.map((expense) => (
            <View key={expense.id} style={styles.expenseCard}>
              <View style={styles.expenseIconWrapper}>
                <View style={styles.expenseIcon}>
                  <ThemedText style={styles.expenseEmoji}>
                    {CATEGORY_EMOJI[expense.category] || '💼'}
                  </ThemedText>
                </View>
              </View>
              <View style={styles.expenseInfo}>
                <ThemedText style={styles.expenseCategory}>{expense.category}</ThemedText>
                <ThemedText style={styles.expenseNotes}>
                  {expense.notes || 'No notes'}
                </ThemedText>
              </View>
              <ThemedText style={styles.expenseAmount}>₱{expense.amount.toFixed(2)}</ThemedText>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyEmoji}>💸</ThemedText>
            <ThemedText style={styles.emptyTitle}>No expenses yet</ThemedText>
            <ThemedText style={styles.emptySubtext}>Tap Add to record your first expense</ThemedText>
          </View>
        )}
      </View>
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
  header: {
    marginBottom: 24,
  },
  greetingSmall: {
    fontSize: 14,
    color: '#A0AEC0',
    marginBottom: 4,
  },
  greetingName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 36,
  },
  mainCard: {
    background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
    backgroundColor: '#7C3AED',
    borderRadius: 28,
    padding: 28,
    marginBottom: 28,
    overflow: 'hidden',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  circleDecor1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.1)',
    right: -20,
    top: -20,
  },
  circleDecor2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.06)',
    right: 40,
    top: -40,
  },
  balanceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 40,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -1,
    marginVertical: 8,
    lineHeight: 48,
  },
  balanceDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 18,
  },
  balanceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  balanceFooterLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 6,
    fontWeight: '600',
  },
  balanceFooterAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A0AEC0',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  expenseCard: {
    flexDirection: 'row',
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
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  expenseIconWrapper: {
    marginRight: 14,
  },
  expenseIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expenseEmoji: {
    lineHeight: 24,
    fontSize: 20,
  },
  expenseInfo: {
    flex: 1,
  },
  expenseCategory: {
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 19,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  expenseNotes: {
    fontSize: 12,
    color: '#A0AEC0',
  },
  expenseAmount: {
    lineHeight: 20,
    fontWeight: '700',
    fontSize: 16,
    color: '#7C3AED',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#A0AEC0',
  },
});
