import { getFunctions, httpsCallable } from 'firebase/functions';

/**
 * Email Service for MoneyMogger
 * Handles sending professional emails with MoneyMogger branding
 */

interface EmailTemplateData {
  recipientEmail: string;
  recipientName?: string;
  subject: string;
  templateType: 'password_reset' | 'welcome' | 'notification';
  data?: Record<string, any>;
}

/**
 * Send a professional email using Firebase Cloud Functions
 * @param emailData - Email data including template type and recipient
 */
export const sendProfessionalEmail = async (emailData: EmailTemplateData) => {
  try {
    const functions = getFunctions();
    const sendEmail = httpsCallable(functions, 'sendEmail');
    
    const result = await sendEmail({
      to: emailData.recipientEmail,
      name: emailData.recipientName,
      subject: emailData.subject,
      templateType: emailData.templateType,
      data: emailData.data,
    });

    return result.data;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

/**
 * Generate password reset email HTML template with professional MoneyMogger branding
 */
export const generatePasswordResetTemplate = (
  resetLink: string,
  userEmail: string,
  expiresIn: string = '24 hours'
) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #f8f7f4 0%, #e8e6f0 100%);
            padding: 20px;
            color: #1c1c1e;
          }
          .wrapper {
            max-width: 600px;
            margin: 0 auto;
          }
          .container {
            background-color: white;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 40px rgba(124, 58, 237, 0.15);
          }
          .header {
            background: linear-gradient(135deg, #7C3AED 0%, #6C63FF 100%);
            padding: 50px 20px;
            text-align: center;
            color: white;
            position: relative;
            overflow: hidden;
          }
          .header::before {
            content: '';
            position: absolute;
            top: -50%;
            right: -50%;
            width: 400px;
            height: 400px;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            border-radius: 50%;
          }
          .header-content {
            position: relative;
            z-index: 1;
          }
          .header-emoji {
            font-size: 56px;
            margin-bottom: 12px;
            display: block;
            animation: bounce 2s infinite;
          }
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-12px); }
          }
          .logo-text {
            font-size: 32px;
            font-weight: 800;
            margin-bottom: 8px;
            letter-spacing: -0.5px;
          }
          .header-subtitle {
            font-size: 14px;
            opacity: 0.95;
            margin: 0;
          }
          .content {
            padding: 45px;
          }
          .greeting {
            font-size: 18px;
            font-weight: 600;
            color: #1c1c1e;
            margin-bottom: 20px;
            line-height: 1.5;
          }
          .description {
            font-size: 15px;
            color: #555555;
            margin-bottom: 30px;
            line-height: 1.7;
          }
          .cta-container {
            text-align: center;
            margin: 45px 0;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #7C3AED 0%, #6C63FF 100%);
            color: white;
            padding: 18px 50px;
            border-radius: 12px;
            text-decoration: none;
            font-weight: 700;
            font-size: 16px;
            letter-spacing: 0.5px;
            box-shadow: 0 8px 25px rgba(124, 58, 237, 0.4);
            transition: all 0.3s ease;
            display: inline-block;
            border: none;
          }
          .cta-button:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 35px rgba(124, 58, 237, 0.5);
          }
          .info-box {
            background: linear-gradient(135deg, #ede9ff 0%, #f0ebff 100%);
            border-left: 5px solid #7C3AED;
            padding: 22px;
            margin: 35px 0;
            border-radius: 10px;
            font-size: 14px;
            color: #5e51a8;
            line-height: 1.7;
          }
          .info-box strong {
            color: #6C63FF;
            display: block;
            margin-bottom: 10px;
            font-size: 15px;
          }
          .security-warning {
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            border: 2px solid #f59e0b;
            padding: 20px;
            margin: 35px 0;
            border-radius: 10px;
            font-size: 13px;
            color: #92400e;
            line-height: 1.7;
          }
          .security-warning strong {
            color: #d97706;
            display: block;
            margin-bottom: 8px;
            font-size: 14px;
          }
          .link-box {
            background-color: #f8f7f4;
            padding: 16px;
            border-radius: 8px;
            word-break: break-all;
            font-size: 12px;
            color: #555555;
            font-family: 'Courier New', monospace;
            border: 1px solid #e8e6f0;
            margin: 20px 0;
            line-height: 1.6;
          }
          .footer {
            background: linear-gradient(135deg, #1C1C2E 0%, #2A2A3E 100%);
            padding: 45px 20px;
            text-align: center;
            border-top: 3px solid #7C3AED;
          }
          .footer-logo {
            color: #7C3AED;
            font-weight: 800;
            font-size: 22px;
            margin-bottom: 15px;
            letter-spacing: -0.5px;
          }
          .footer-text {
            font-size: 13px;
            color: #A0AEC0;
            margin-bottom: 10px;
            line-height: 1.6;
          }
          .footer-links {
            font-size: 12px;
            color: #A0AEC0;
            margin: 15px 0;
          }
          .footer-links a {
            color: #7C3AED;
            text-decoration: none;
            margin: 0 15px;
            font-weight: 600;
            transition: color 0.3s;
          }
          .divider {
            height: 2px;
            background: linear-gradient(90deg, transparent 0%, #7C3AED 50%, transparent 100%);
            margin: 35px 0;
          }
          .highlight {
            color: #7C3AED;
            font-weight: 600;
          }
          @media (max-width: 600px) {
            .content {
              padding: 30px 20px;
            }
            .header {
              padding: 40px 15px;
            }
            .footer {
              padding: 30px 15px;
            }
            .cta-button {
              padding: 16px 40px;
              font-size: 15px;
            }
          }
        </style>
      </head>
      <body>
        <div class="wrapper">
          <div class="container">
            <!-- Header -->
            <div class="header">
              <div class="header-content">
                <div class="header-emoji">💰✨</div>
                <div class="logo-text">MoneyMogger</div>
                <p class="header-subtitle">Password Reset Request</p>
              </div>
            </div>

            <!-- Content -->
            <div class="content">
              <div class="greeting">
                Hi there! 👋
              </div>

              <div class="description">
                We received a request to reset the password for your <span class="highlight">MoneyMogger</span> account. If you made this request, click the button below to create a new, secure password.
              </div>

              <!-- CTA Button -->
              <div class="cta-container">
                <a href="${resetLink}" class="cta-button">✨ Reset My Password</a>
              </div>

              <!-- Info Box -->
              <div class="info-box">
                <strong>⏱️ Time Limit</strong>
                This password reset link will expire in <strong>${expiresIn}</strong>. After that, you'll need to request a new reset link. Make sure to keep this link secure!
              </div>

              <!-- Divider -->
              <div class="divider"></div>

              <!-- Manual Link -->
              <div class="description">
                If the button above doesn't work, copy and paste this link into your browser:
              </div>
              <div class="link-box">
                ${resetLink}
              </div>

              <!-- Security Warning -->
              <div class="security-warning">
                🔒 <strong>Security Notice:</strong> <span class="highlight">MoneyMogger</span> will never ask you for your password via email. This is a legitimate password reset request from your account. Do not share this link or email with anyone!
              </div>

              <!-- Didn't Request Section -->
              <div class="description">
                <strong>Didn't request this?</strong> No problem! You can safely ignore this email. Your account is secure. However, if you're concerned about unauthorized access, you can change your password anytime in your <span class="highlight">MoneyMogger</span> account settings or contact our support team.
              </div>
            </div>

            <!-- Footer -->
            <div class="footer">
              <div class="footer-logo">💰 MoneyMogger</div>
              <div class="footer-text">
                © ${new Date().getFullYear()} MoneyMogger. All rights reserved.
              </div>
              <div class="footer-text">
                <strong>📧 Account:</strong> ${userEmail}
              </div>
              <div class="footer-links">
                <a href="https://moneymogger.com">Website</a>
                <a href="https://moneymogger.com/privacy">Privacy Policy</a>
                <a href="https://moneymogger.com/terms">Terms of Service</a>
              </div>
              <div class="footer-text" style="margin-top: 20px; font-size: 11px; opacity: 0.7;">
                You're receiving this because you have a MoneyMogger account
              </div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
};

/**
 * Generate welcome email HTML template with professional MoneyMogger branding
 */
export const generateWelcomeTemplate = (userName: string) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #f8f7f4 0%, #e8e6f0 100%);
            padding: 20px;
            color: #1c1c1e;
          }
          .wrapper {
            max-width: 600px;
            margin: 0 auto;
          }
          .container {
            background-color: white;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 40px rgba(124, 58, 237, 0.15);
          }
          .header {
            background: linear-gradient(135deg, #7C3AED 0%, #6C63FF 100%);
            padding: 50px 20px;
            text-align: center;
            color: white;
            position: relative;
            overflow: hidden;
          }
          .header::before {
            content: '';
            position: absolute;
            top: -50%;
            right: -50%;
            width: 400px;
            height: 400px;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            border-radius: 50%;
          }
          .header-content {
            position: relative;
            z-index: 1;
          }
          .header-emoji {
            font-size: 56px;
            margin-bottom: 12px;
            display: block;
            animation: bounce 2s infinite;
          }
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-12px); }
          }
          .logo-text {
            font-size: 32px;
            font-weight: 800;
            margin-bottom: 8px;
            letter-spacing: -0.5px;
          }
          .header-subtitle {
            font-size: 14px;
            opacity: 0.95;
            margin: 0;
          }
          .content {
            padding: 45px;
          }
          .greeting {
            font-size: 18px;
            font-weight: 600;
            color: #1c1c1e;
            margin-bottom: 20px;
            line-height: 1.5;
          }
          .description {
            font-size: 15px;
            color: #555555;
            margin-bottom: 30px;
            line-height: 1.7;
          }
          .features {
            background: linear-gradient(135deg, #ede9ff 0%, #f0ebff 100%);
            padding: 25px;
            border-radius: 10px;
            margin: 35px 0;
            border-left: 5px solid #7C3AED;
          }
          .feature-item {
            font-size: 15px;
            color: #1c1c1e;
            margin-bottom: 15px;
            line-height: 1.6;
            display: flex;
            align-items: center;
          }
          .feature-item::before {
            content: '✨';
            margin-right: 12px;
            font-size: 18px;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #7C3AED 0%, #6C63FF 100%);
            color: white;
            padding: 14px 40px;
            border-radius: 12px;
            text-decoration: none;
            font-weight: 700;
            font-size: 15px;
            letter-spacing: 0.5px;
            box-shadow: 0 8px 25px rgba(124, 58, 237, 0.4);
            display: inline-block;
            margin-top: 20px;
          }
          .footer {
            background: linear-gradient(135deg, #1C1C2E 0%, #2A2A3E 100%);
            padding: 45px 20px;
            text-align: center;
            border-top: 3px solid #7C3AED;
          }
          .footer-logo {
            color: #7C3AED;
            font-weight: 800;
            font-size: 22px;
            margin-bottom: 15px;
            letter-spacing: -0.5px;
          }
          .footer-text {
            font-size: 13px;
            color: #A0AEC0;
            margin-bottom: 10px;
            line-height: 1.6;
          }
          .footer-links a {
            color: #7C3AED;
            text-decoration: none;
            margin: 0 12px;
            font-weight: 600;
          }
          .highlight {
            color: #7C3AED;
            font-weight: 600;
          }
        </style>
      </head>
      <body>
        <div class="wrapper">
          <div class="container">
            <div class="header">
              <div class="header-content">
                <div class="header-emoji">🎉✨</div>
                <div class="logo-text">MoneyMogger</div>
                <p class="header-subtitle">Welcome to Your Financial Journey!</p>
              </div>
            </div>

            <div class="content">
              <div class="greeting">
                Welcome to MoneyMogger, ${userName}! 🚀
              </div>

              <div class="description">
                Your account has been successfully created! You're now ready to start tracking your expenses and managing your finances with ease. Let's get you started on your money-moggling journey!
              </div>

              <div class="features">
                <div class="feature-item">Track your daily expenses with ease</div>
                <div class="feature-item">View detailed spending analytics and reports</div>
                <div class="feature-item">Generate professional financial statements</div>
                <div class="feature-item">Keep your data secure with encryption</div>
                <div class="feature-item">Access your account anytime, anywhere</div>
              </div>

              <div class="description">
                Get started by logging in to your <span class="highlight">MoneyMogger</span> account and adding your first expense. Our intuitive interface makes it simple to categorize and track your spending. Start building your financial aura today! 💰✨
              </div>
            </div>

            <div class="footer">
              <div class="footer-logo">💰 MoneyMogger</div>
              <div class="footer-text">
                © ${new Date().getFullYear()} MoneyMogger. All rights reserved.
              </div>
              <div class="footer-text">
                Questions? Contact us at <strong>support@moneymogger.com</strong>
              </div>
              <div style="margin-top: 15px; font-size: 12px; color: #A0AEC0;">
                <a href="https://moneymogger.com/privacy" style="color: #7C3AED; text-decoration: none;">Privacy Policy</a>
                <a href="https://moneymogger.com/terms" style="color: #7C3AED; text-decoration: none; margin-left: 15px;">Terms of Service</a>
              </div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
};
