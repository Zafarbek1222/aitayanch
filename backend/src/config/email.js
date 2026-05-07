import nodemailer from 'nodemailer';
import logger from './logger.js';

// Email configuration
const emailConfig = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  },
  from: process.env.EMAIL_FROM || 'noreply@wirm-platform.com'
};

// Create transporter
const createTransporter = () => {
  try {
    const transporter = nodemailer.createTransporter({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.secure,
      auth: {
        user: emailConfig.auth.user,
        pass: emailConfig.auth.pass
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    // Verify connection
    transporter.verify((error, success) => {
      if (error) {
        logger.error('Email transporter verification failed:', error);
      } else {
        logger.info('Email transporter is ready to send messages');
      }
    });

    return transporter;
  } catch (error) {
    logger.error('Failed to create email transporter:', error);
    return null;
  }
};

// Email templates
const emailTemplates = {
  // Welcome email
  welcome: (userName) => ({
    subject: 'Welcome to WIRM Platform',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to WIRM Platform</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4f46e5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .button { background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to WIRM Platform</h1>
          </div>
          <div class="content">
            <p>Hello ${userName},</p>
            <p>Welcome to the Women's Issue Reporting and Management Platform! We're glad to have you as part of our community.</p>
            <p>Our platform provides a safe and secure way to report, track, and manage issues affecting women in our community.</p>
            <p>You can now:</p>
            <ul>
              <li>Report issues anonymously or with your identity</li>
              <li>Track the status of your reported issues</li>
              <li>Receive real-time updates</li>
              <li>Communicate with assigned staff members</li>
            </ul>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard" class="button">Go to Dashboard</a>
            <p>If you have any questions, please don't hesitate to contact our support team.</p>
            <p>Best regards,<br>The WIRM Platform Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 WIRM Platform. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // Issue status update
  issueStatusUpdate: (issueData, userName) => ({
    subject: `Issue Status Update: ${issueData.title || 'Your Issue'}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Issue Status Update</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4f46e5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .status-badge { padding: 4px 12px; border-radius: 20px; color: white; font-weight: bold; text-transform: uppercase; font-size: 12px; }
          .status-pending { background: #f59e0b; }
          .status-in_progress { background: #3b82f6; }
          .status-completed { background: #10b981; }
          .status-resolved { background: #6366f1; }
          .status-reopened { background: #ef4444; }
          .button { background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Issue Status Update</h1>
          </div>
          <div class="content">
            <p>Hello ${userName},</p>
            <p>There's an update on your reported issue:</p>
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <h3>${issueData.title || 'Issue Details'}</h3>
              <p><strong>Status:</strong> <span class="status-badge status-${issueData.status}">${issueData.status.replace('_', ' ')}</span></p>
              <p><strong>Description:</strong> ${issueData.description}</p>
              ${issueData.assignedStaff ? `<p><strong>Assigned to:</strong> ${issueData.assignedStaff}</p>` : ''}
              ${issueData.notes ? `<p><strong>Latest Note:</strong> ${issueData.notes}</p>` : ''}
            </div>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/issues/${issueData.id}" class="button">View Issue Details</a>
            <p>You can view more details and track the progress on your dashboard.</p>
            <p>Best regards,<br>The WIRM Platform Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 WIRM Platform. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // New issue assignment (for staff)
  newIssueAssignment: (issueData, staffName) => ({
    subject: `New Issue Assigned: ${issueData.title || 'New Issue'}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Issue Assignment</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4f46e5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .priority-badge { padding: 4px 12px; border-radius: 20px; color: white; font-weight: bold; text-transform: uppercase; font-size: 12px; }
          .priority-low { background: #6b7280; }
          .priority-medium { background: #f59e0b; }
          .priority-high { background: #ef4444; }
          .priority-urgent { background: #dc2626; }
          .button { background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>New Issue Assignment</h1>
          </div>
          <div class="content">
            <p>Hello ${staffName},</p>
            <p>A new issue has been assigned to you:</p>
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <h3>${issueData.title || 'Issue Details'}</h3>
              <p><strong>Priority:</strong> <span class="priority-badge priority-${issueData.priority}">${issueData.priority}</span></p>
              <p><strong>Reported by:</strong> ${issueData.reportedBy}</p>
              <p><strong>Location:</strong> ${issueData.location}</p>
              <p><strong>Description:</strong> ${issueData.description}</p>
              <p><strong>Reported on:</strong> ${new Date(issueData.createdAt).toLocaleDateString()}</p>
            </div>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/staff/issues/${issueData.id}" class="button">View Issue Details</a>
            <p>Please review this issue and take appropriate action.</p>
            <p>Best regards,<br>The WIRM Platform Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 WIRM Platform. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // Password reset
  passwordReset: (userName, resetLink) => ({
    subject: 'Password Reset Request',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ef4444; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .button { background: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .warning { background: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 6px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <p>Hello ${userName},</p>
            <p>We received a request to reset your password for your WIRM Platform account.</p>
            <div class="warning">
              <p><strong>Important:</strong> This link will expire in 1 hour for security reasons.</p>
              <p>If you didn't request this password reset, please ignore this email and your password will remain unchanged.</p>
            </div>
            <a href="${resetLink}" class="button">Reset Password</a>
            <p>If the button above doesn't work, you can copy and paste this link into your browser:</p>
            <p style="word-break: break-all; background: #f3f4f6; padding: 10px; border-radius: 4px;">${resetLink}</p>
            <p>Best regards,<br>The WIRM Platform Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 WIRM Platform. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `
  })
};

// Email service class
class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = false;
    this.init();
  }

  init() {
    if (emailConfig.auth.user && emailConfig.auth.pass) {
      this.transporter = createTransporter();
      this.isConfigured = true;
      logger.info('Email service initialized');
    } else {
      logger.warn('Email service not configured - missing SMTP credentials');
    }
  }

  async sendEmail(to, template, data = {}) {
    if (!this.isConfigured || !this.transporter) {
      logger.warn('Email service not available, skipping email send');
      return false;
    }

    try {
      const emailContent = emailTemplates[template](data);
      
      const mailOptions = {
        from: emailConfig.from,
        to: Array.isArray(to) ? to.join(', ') : to,
        subject: emailContent.subject,
        html: emailContent.html
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      logger.info('Email sent successfully', {
        to: mailOptions.to,
        subject: mailOptions.subject,
        messageId: result.messageId
      });

      return true;
    } catch (error) {
      logger.error('Failed to send email:', error);
      return false;
    }
  }

  async sendWelcomeEmail(userEmail, userName) {
    return this.sendEmail(userEmail, 'welcome', { userName });
  }

  async sendIssueStatusUpdate(userEmail, issueData, userName) {
    return this.sendEmail(userEmail, 'issueStatusUpdate', { 
      issueData, 
      userName 
    });
  }

  async sendNewIssueAssignment(staffEmail, issueData, staffName) {
    return this.sendEmail(staffEmail, 'newIssueAssignment', { 
      issueData, 
      staffName 
    });
  }

  async sendPasswordResetEmail(userEmail, userName, resetLink) {
    return this.sendEmail(userEmail, 'passwordReset', { 
      userName, 
      resetLink 
    });
  }

  // Test email configuration
  async testEmail() {
    if (!this.isConfigured) {
      return { success: false, message: 'Email service not configured' };
    }

    try {
      const testEmail = {
        from: emailConfig.from,
        to: emailConfig.auth.user, // Send to self for testing
        subject: 'WIRM Platform Email Test',
        html: `
          <h2>Email Test Successful</h2>
          <p>This is a test email from the WIRM Platform email service.</p>
          <p>Sent at: ${new Date().toISOString()}</p>
        `
      };

      const result = await this.transporter.sendMail(testEmail);
      
      logger.info('Test email sent successfully', { messageId: result.messageId });
      
      return { 
        success: true, 
        message: 'Test email sent successfully',
        messageId: result.messageId
      };
    } catch (error) {
      logger.error('Test email failed:', error);
      return { 
        success: false, 
        message: error.message 
      };
    }
  }
}

// Create singleton instance
const emailService = new EmailService();

export default emailService;
