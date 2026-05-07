import nodemailer from 'nodemailer';
import { EmailVerification, PasswordReset, User } from '../models/index.js';
import { logger } from '../config/logger.js';
import config from '../config/index.js';

class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = false;
    this.initializeTransporter();
  }

  initializeTransporter() {
    try {
      const emailConfig = {
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      };

      // Validate required email configuration
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        logger.warn('Email service not configured - missing EMAIL_USER or EMAIL_PASS');
        return;
      }

      this.transporter = nodemailer.createTransporter(emailConfig);
      this.isConfigured = true;
      
      logger.info('Email service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize email service:', error);
    }
  }

  async sendEmail(to, subject, html, text = null) {
    if (!this.isConfigured) {
      logger.warn('Email service not configured, skipping email send');
      return false;
    }

    try {
      const mailOptions = {
        from: `"${process.env.EMAIL_FROM_NAME || 'WIRM Platform'}" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
        text: text || this.htmlToText(html),
      };

      const info = await this.transporter.sendMail(mailOptions);
      
      logger.info('Email sent successfully', {
        messageId: info.messageId,
        to,
        subject
      });

      return true;
    } catch (error) {
      logger.error('Failed to send email:', {
        to,
        subject,
        error: error.message
      });
      return false;
    }
  }

  async sendVerificationEmail(userId, email) {
    try {
      const token = this.generateToken();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await EmailVerification.create({
        email,
        token,
        userId,
        expiresAt
      });

      const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${token}`;
      
      const html = this.getVerificationEmailTemplate(verificationUrl);
      const subject = 'Verify your email address - WIRM Platform';

      const sent = await this.sendEmail(email, subject, html);
      
      if (sent) {
        logger.info('Verification email sent', { userId, email });
      }

      return sent;
    } catch (error) {
      logger.error('Failed to send verification email:', error);
      return false;
    }
  }

  async sendPasswordResetEmail(userId, email) {
    try {
      const token = this.generateToken();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await PasswordReset.create({
        email,
        token,
        userId,
        expiresAt
      });

      const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
      
      const html = this.getPasswordResetEmailTemplate(resetUrl);
      const subject = 'Reset your password - WIRM Platform';

      const sent = await this.sendEmail(email, subject, html);
      
      if (sent) {
        logger.info('Password reset email sent', { userId, email });
      }

      return sent;
    } catch (error) {
      logger.error('Failed to send password reset email:', error);
      return false;
    }
  }

  async sendIssueStatusNotification(userEmail, userName, issueId, issueTitle, status) {
    try {
      const issueUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/issues/${issueId}`;
      
      const html = this.getIssueStatusEmailTemplate(userName, issueTitle, status, issueUrl);
      const subject = `Issue Status Update: ${status} - WIRM Platform`;

      const sent = await this.sendEmail(userEmail, subject, html);
      
      if (sent) {
        logger.info('Issue status notification sent', { userEmail, issueId, status });
      }

      return sent;
    } catch (error) {
      logger.error('Failed to send issue status notification:', error);
      return false;
    }
  }

  async sendWelcomeEmail(userEmail, userName) {
    try {
      const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login`;
      
      const html = this.getWelcomeEmailTemplate(userName, loginUrl);
      const subject = 'Welcome to WIRM Platform';

      const sent = await this.sendEmail(userEmail, subject, html);
      
      if (sent) {
        logger.info('Welcome email sent', { userEmail, userName });
      }

      return sent;
    } catch (error) {
      logger.error('Failed to send welcome email:', error);
      return false;
    }
  }

  async sendSecurityAlert(userEmail, userName, alertType, details = {}) {
    try {
      const html = this.getSecurityAlertEmailTemplate(userName, alertType, details);
      const subject = `Security Alert: ${alertType} - WIRM Platform`;

      const sent = await this.sendEmail(userEmail, subject, html);
      
      if (sent) {
        logger.info('Security alert sent', { userEmail, alertType });
      }

      return sent;
    } catch (error) {
      logger.error('Failed to send security alert:', error);
      return false;
    }
  }

  generateToken() {
    return require('crypto').randomBytes(32).toString('hex');
  }

  htmlToText(html) {
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  // Email templates
  getVerificationEmailTemplate(verificationUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verification</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #6366f1; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .button { display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>WIRM Platform</h1>
          </div>
          <div class="content">
            <h2>Email Verification</h2>
            <p>Thank you for registering with WIRM Platform. Please click the button below to verify your email address:</p>
            <a href="${verificationUrl}" class="button">Verify Email</a>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p>${verificationUrl}</p>
            <p>This link will expire in 24 hours.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 WIRM Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getPasswordResetEmailTemplate(resetUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .button { display: inline-block; padding: 12px 24px; background: #dc2626; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
          .warning { background: #fef2f2; border: 1px solid #fecaca; padding: 10px; border-radius: 4px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>WIRM Platform</h1>
          </div>
          <div class="content">
            <h2>Password Reset</h2>
            <p>You requested to reset your password. Click the button below to proceed:</p>
            <a href="${resetUrl}" class="button">Reset Password</a>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p>${resetUrl}</p>
            <div class="warning">
              <p><strong>Security Notice:</strong> This link will expire in 1 hour. If you didn't request this password reset, please ignore this email.</p>
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2024 WIRM Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getIssueStatusEmailTemplate(userName, issueTitle, status, issueUrl) {
    const statusColors = {
      'pending': '#f59e0b',
      'in_progress': '#3b82f6',
      'completed': '#10b981',
      'reopened': '#ef4444',
      'redirected': '#8b5cf6'
    };

    const color = statusColors[status] || '#6b7280';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Issue Status Update</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: ${color}; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .button { display: inline-block; padding: 12px 24px; background: ${color}; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
          .status-badge { display: inline-block; padding: 4px 8px; background: ${color}; color: white; border-radius: 4px; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>WIRM Platform</h1>
          </div>
          <div class="content">
            <h2>Issue Status Update</h2>
            <p>Hello ${userName},</p>
            <p>Your issue has been updated:</p>
            <p><strong>Title:</strong> ${issueTitle}</p>
            <p><strong>Status:</strong> <span class="status-badge">${status.toUpperCase()}</span></p>
            <a href="${issueUrl}" class="button">View Issue</a>
            <p>You can view the full details and any notes added by staff by clicking the button above.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 WIRM Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getWelcomeEmailTemplate(userName, loginUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to WIRM Platform</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10b981; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .button { display: inline-block; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>WIRM Platform</h1>
          </div>
          <div class="content">
            <h2>Welcome, ${userName}!</h2>
            <p>Thank you for joining the Women's Issue Reporting and Management Platform. Your account has been successfully created.</p>
            <p>You can now:</p>
            <ul>
              <li>Report issues and track their progress</li>
              <li>Communicate with staff members</li>
              <li>Receive notifications about your issues</li>
              <li>Access support resources</li>
            </ul>
            <a href="${loginUrl}" class="button">Login to Your Account</a>
            <p>If you have any questions, please don't hesitate to contact our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 WIRM Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getSecurityAlertEmailTemplate(userName, alertType, details) {
    const alertMessages = {
      'LOGIN_ATTEMPT': 'There was a login attempt to your account',
      'PASSWORD_CHANGE': 'Your password was successfully changed',
      'ACCOUNT_LOCKED': 'Your account has been temporarily locked due to multiple failed login attempts',
      'NEW_DEVICE': 'Your account was accessed from a new device'
    };

    const message = alertMessages[alertType] || 'A security event occurred on your account';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Security Alert</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
          .alert { background: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 4px; margin: 15px 0; }
          .details { background: #f3f4f6; padding: 10px; border-radius: 4px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>WIRM Platform</h1>
          </div>
          <div class="content">
            <h2>Security Alert</h2>
            <p>Hello ${userName},</p>
            <div class="alert">
              <p><strong>${message}</strong></p>
            </div>
            ${details ? `
              <div class="details">
                <p><strong>Details:</strong></p>
                <ul>
                  ${Object.entries(details).map(([key, value]) => `<li>${key}: ${value}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
            <p>If you didn't perform this action, please secure your account immediately:</p>
            <ol>
              <li>Change your password</li>
              <li>Enable two-factor authentication</li>
              <li>Contact support if needed</li>
            </ol>
          </div>
          <div class="footer">
            <p>&copy; 2024 WIRM Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

// Create singleton instance
export const emailService = new EmailService();
export default emailService;
