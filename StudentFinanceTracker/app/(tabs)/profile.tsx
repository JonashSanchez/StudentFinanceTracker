import { ThemedText } from '@/components/themed-text';
import { auth, db } from '@/firebaseConfig';
import * as Print from 'expo-print';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { sendPasswordResetEmail, signOut } from 'firebase/auth';
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

interface Expense {
  amount: number;
  category: string;
  notes: string;
  createdAt: Timestamp;
}

export default function ProfileScreen() {
  const [loading, setLoading] = useState(false);
  const userEmail = auth.currentUser?.email || '';
  const router = useRouter();

  const handleGenerateStatement = async () => {
    if (!auth.currentUser) return;

    setLoading(true);
    try {
      // Fetch all expenses
      const expensesRef = collection(db, 'expenses');
      const q = query(
        expensesRef,
        where('userId', '==', auth.currentUser.uid)
      );

      const snapshot = await getDocs(q);
      const expenses: Expense[] = snapshot.docs.map((doc) => ({
        ...doc.data(),
      } as Expense));

      // Calculate total
      const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

      // Generate HTML
      const tableRows = expenses
        .map(
          (exp) => `
        <tr>
          <td>${new Date(exp.createdAt.toDate()).toLocaleDateString('en-PH')}</td>
          <td>${exp.category}</td>
          <td>${exp.notes || '-'}</td>
          <td>₱${exp.amount.toFixed(2)}</td>
        </tr>
      `
        )
        .join('');

      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8" />
            <style>
              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }
              html, body {
                width: 100%;
                height: 100%;
              }
              body {
                font-family: 'Segoe UI', Arial, sans-serif;
                background: #ffffff;
                padding: 20px;
                color: #1c1c1e;
                line-height: 1.6;
              }
              .container {
                max-width: 800px;
                margin: 0 auto;
                background: #ffffff;
                padding: 30px;
              }
              .header {
                text-align: center;
                margin-bottom: 30px;
                border-bottom: 4px solid #7C3AED;
                padding-bottom: 25px;
              }
              .logo {
                font-size: 36px;
                margin-bottom: 10px;
              }
              .header h1 {
                margin: 10px 0;
                font-size: 32px;
                color: #7C3AED;
                font-weight: 900;
                letter-spacing: -1px;
              }
              .header-subtitle {
                font-size: 14px;
                color: #666;
                margin: 8px 0;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 1px;
              }
              .header-meta {
                font-size: 12px;
                color: #999;
                margin-top: 15px;
                line-height: 1.8;
              }
              .user-email {
                font-size: 13px;
                color: #1c1c1e;
                margin: 10px 0;
                font-weight: 600;
              }
              .summary {
                display: flex;
                justify-content: space-between;
                margin: 30px 0;
                padding: 25px;
                background: linear-gradient(135deg, #f3f0ff 0%, #ede9ff 100%);
                border-radius: 12px;
                border: 2px solid #e9d5ff;
              }
              .summary-item {
                flex: 1;
                text-align: center;
                padding: 0 15px;
              }
              .summary-item:not(:last-child) {
                border-right: 2px solid #ddd6fe;
              }
              .summary-label {
                display: block;
                font-size: 11px;
                color: #666;
                margin-bottom: 10px;
                text-transform: uppercase;
                font-weight: 700;
                letter-spacing: 1px;
              }
              .summary-value {
                display: block;
                font-size: 24px;
                color: #7C3AED;
                font-weight: 900;
              }
              .table-section {
                margin: 30px 0;
              }
              .table-title {
                font-size: 14px;
                color: #1c1c1e;
                margin-bottom: 15px;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin: 15px 0;
              }
              thead {
                background-color: #7C3AED;
              }
              th {
                color: #ffffff;
                padding: 14px;
                text-align: left;
                font-weight: 700;
                font-size: 12px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                border: none;
              }
              th:last-child {
                text-align: right;
              }
              td {
                padding: 14px;
                border-bottom: 1px solid #e8e6f0;
                font-size: 13px;
                color: #1c1c1e;
              }
              td:last-child {
                text-align: right;
                color: #7C3AED;
                font-weight: 600;
              }
              tbody tr {
                background: #ffffff;
                transition: background 0.2s;
              }
              tbody tr:nth-child(even) {
                background: #f9f7ff;
              }
              tbody tr:hover {
                background: #f3f0ff;
              }
              .total-row {
                background: #f3f0ff !important;
                font-weight: 700;
                border-top: 3px solid #7C3AED;
                border-bottom: 3px solid #7C3AED;
              }
              .total-row td {
                color: #7C3AED;
                font-size: 14px;
                padding: 16px 14px;
              }
              .empty-state {
                text-align: center;
                padding: 40px 20px;
                background: #f9f7ff;
                border-radius: 8px;
                margin: 20px 0;
              }
              .empty-state-text {
                font-size: 14px;
                color: #999;
              }
              .footer {
                text-align: center;
                margin-top: 40px;
                padding-top: 25px;
                border-top: 2px solid #e8e6f0;
                font-size: 12px;
                color: #999;
              }
              .footer-brand {
                font-weight: 700;
                color: #7C3AED;
                margin-bottom: 8px;
              }
              .footer-time {
                font-size: 11px;
                color: #ccc;
              }
              @media print {
                body {
                  background: white;
                }
                .container {
                  padding: 0;
                  box-shadow: none;
                }
                table {
                  page-break-inside: avoid;
                }
              }
            </style>
          </head>
          <body>
            <div class="container">
              <!-- Header -->
              <div class="header">
                <div class="logo">💰✨</div>
                <h1>MoneyMogger</h1>
                <div class="header-subtitle">Expense Statement of Account</div>
                <div class="header-meta">
                  <div class="user-email">📧 ${userEmail}</div>
                  <div>📅 Generated: ${new Date().toLocaleDateString('en-PH')}</div>
                  <div>🕐 Time: ${new Date().toLocaleTimeString('en-PH')}</div>
                </div>
              </div>
              
              <!-- Summary Section -->
              <div class="summary">
                <div class="summary-item">
                  <span class="summary-label">Total Spent</span>
                  <span class="summary-value">₱${expenses.length > 0 ? expenses.reduce((sum, e) => sum + e.amount, 0).toFixed(2) : '0.00'}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Transactions</span>
                  <span class="summary-value">${expenses.length}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Average/Transaction</span>
                  <span class="summary-value">₱${expenses.length > 0 ? (expenses.reduce((sum, e) => sum + e.amount, 0) / expenses.length).toFixed(2) : '0.00'}</span>
                </div>
              </div>
              
              <!-- Expenses Table -->
              <div class="table-section">
                <div class="table-title">📝 Expense Details</div>
                ${expenses.length > 0 ? `
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Category</th>
                      <th>Description</th>
                      <th style="text-align: right;">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${tableRows}
                    <tr class="total-row">
                      <td colspan="3">💰 TOTAL</td>
                      <td>₱${expenses.reduce((sum, e) => sum + e.amount, 0).toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
                ` : `
                <div class="empty-state">
                  <div class="empty-state-text">No expenses recorded yet. Start adding expenses to see them here!</div>
                </div>
                `}
              </div>
              
              <!-- Footer -->
              <div class="footer">
                <div class="footer-brand">💜 MoneyMogger Financial Report</div>
                <div>© ${new Date().getFullYear()} MoneyMogger. All rights reserved.</div>
                <div class="footer-time">This is a professional auto-generated statement. Keep this for your records.</div>
              </div>
            </div>
          </body>
        </html>
      `;

      // Generate PDF
      const { uri } = await Print.printToFileAsync({ html });

      // Share PDF
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share your statement',
        UTI: 'com.adobe.pdf',
      });

      Alert.alert('Success', 'Statement generated and ready to share');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Logout',
          onPress: async () => {
            try {
              await signOut(auth);
              // Auth state change will trigger navigation in _layout.tsx
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const handleResetPassword = async () => {
    if (!userEmail) return;

    Alert.alert(
      'Reset Password',
      `We'll send a password reset link to ${userEmail}. Check your email for instructions.`,
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Send Reset Link',
          onPress: async () => {
            setLoading(true);
            try {
              await sendPasswordResetEmail(auth, userEmail);
              Alert.alert(
                'Success',
                'Password reset email sent! Check your inbox for instructions.',
                [{ text: 'OK', onPress: () => {} }]
              );
            } catch (error: any) {
              Alert.alert('Error', error.message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.gradient}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Banner */}
      <View style={styles.headerBanner}>
        <View style={styles.avatarContainer}>
          <ThemedText style={styles.avatarText}>
            {userEmail.charAt(0).toUpperCase()}
          </ThemedText>
        </View>
        <View style={styles.headerInfo}>
          <ThemedText style={styles.headerLabel}>Account Email</ThemedText>
          <ThemedText style={styles.headerEmail}>{userEmail}</ThemedText>
        </View>
      </View>

      {/* Actions Section */}
      <View style={styles.actionsSection}>
        <ThemedText style={styles.actionsTitle}>Actions</ThemedText>
        
        <TouchableOpacity
          style={[styles.button, styles.primaryButton, loading && styles.disabled]}
          onPress={handleGenerateStatement}
          disabled={loading}
        >
          <ThemedText style={styles.buttonIcon}>📄</ThemedText>
          <ThemedText style={styles.buttonText}>
            {loading ? 'Generating...' : 'Generate Statement (PDF)'}
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.warningButton, loading && styles.disabled]}
          onPress={handleResetPassword}
          disabled={loading}
        >
          <ThemedText style={styles.buttonIcon}>🔐</ThemedText>
          <ThemedText style={styles.buttonText}>Reset Password</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.dangerButton]}
          onPress={handleLogout}
        >
          <ThemedText style={styles.buttonIcon}>🚪</ThemedText>
          <ThemedText style={styles.buttonText}>Log Out</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Info Card */}
      <View style={styles.infoCard}>
        <ThemedText style={styles.infoTitle}>💡 Tip</ThemedText>
        <ThemedText style={styles.infoText}>Generate your spending statement regularly to track your financial progress.</ThemedText>
      </View>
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
  headerBanner: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(124, 58, 237, 0.4)',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerInfo: {
    flex: 1,
  },
  headerLabel: {
    fontSize: 11,
    color: '#A0AEC0',
    fontWeight: '700',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  headerEmail: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 20,
  },
  actionsSection: {
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 24,
  },
  actionsTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A0AEC0',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 16,
    marginLeft: 4,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  primaryButton: {
    backgroundColor: '#7C3AED',
    shadowColor: '#7C3AED',
    shadowOpacity: 0.3,
  },
  warningButton: {
    backgroundColor: '#F59E0B',
    shadowColor: '#F59E0B',
    shadowOpacity: 0.3,
  },
  dangerButton: {
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
    shadowOpacity: 0.25,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.3,
  },
  disabled: {
    opacity: 0.6,
  },
  infoCard: {
    backgroundColor: '#2A2A3E',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 40,
    borderLeftWidth: 5,
    borderLeftColor: '#7C3AED',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#A0AEC0',
    lineHeight: 18,
  },
});
