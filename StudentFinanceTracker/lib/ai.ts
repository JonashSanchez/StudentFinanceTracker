import { Timestamp } from 'firebase/firestore';

interface Expense {
  id?: string;
  amount: number;
  category: string;
  notes: string;
  createdAt?: Timestamp;
}

export async function getBudgetAdvice(expenses: Expense[]): Promise<string> {
  try {
    // Calculate total
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Format expense list
    const expenseList = expenses
      .map((exp) => {
        const date = exp.createdAt
          ? new Date(exp.createdAt.toDate()).toLocaleDateString('en-PH')
          : 'N/A';
        return `- ${date}: ${exp.category} - ₱${exp.amount.toFixed(2)} (${exp.notes || 'no notes'})`;
      })
      .join('\n');

    const userMessage = `I've spent ₱${totalSpent.toFixed(2)} recently. Here are my expenses:\n${expenseList}\n\nPlease give me exactly 3 short, specific money-saving tips under 150 words total.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.EXPO_PUBLIC_CLAUDE_KEY || '',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 300,
        system: 'You are a friendly student budget advisor in the Philippines. Help students save money and manage their spending wisely.',
        messages: [
          {
            role: 'user',
            content: userMessage,
          },
        ],
      }),
    });

    const data = await response.json();

    if (data.error) {
      return `Error: ${data.error.message}`;
    }

    return data.content[0].text;
  } catch (error: any) {
    return `Unable to get advice at the moment. Please try again later.`;
  }
}
