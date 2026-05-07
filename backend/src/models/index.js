import { Sequelize, DataTypes } from 'sequelize';
import databaseConfig from '../config/database.js';

const env = process.env.NODE_ENV || 'development';
const config = databaseConfig[env];

const sequelize = new Sequelize(config);

const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: true, unique: true, validate: { isEmail: true } },
  phone: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('user', 'staff', 'super_admin'), allowNull: false, defaultValue: 'user' },
  locationId: { type: DataTypes.UUID, allowNull: true },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  lastLogin: { type: DataTypes.DATE, allowNull: true },
  onboardingCompleted: { type: DataTypes.BOOLEAN, defaultValue: false },
  // Enhanced user fields
  avatar: { type: DataTypes.STRING, allowNull: true },
  department: { type: DataTypes.STRING, allowNull: true },
  position: { type: DataTypes.STRING, allowNull: true },
  dateOfBirth: { type: DataTypes.DATE, allowNull: true },
  gender: { type: DataTypes.ENUM('male', 'female', 'other'), allowNull: true },
  preferredLanguage: { type: DataTypes.STRING, defaultValue: 'uz' },
  timezone: { type: DataTypes.STRING, defaultValue: 'Asia/Tashkent' },
  emailVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  phoneVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  twoFactorEnabled: { type: DataTypes.BOOLEAN, defaultValue: false },
  twoFactorSecret: { type: DataTypes.STRING, allowNull: true },
  failedLoginAttempts: { type: DataTypes.INTEGER, defaultValue: 0 },
  lockedUntil: { type: DataTypes.DATE, allowNull: true },
  passwordResetToken: { type: DataTypes.STRING, allowNull: true },
  passwordResetExpires: { type: DataTypes.DATE, allowNull: true },
  emailVerificationToken: { type: DataTypes.STRING, allowNull: true },
  lastPasswordChange: { type: DataTypes.DATE, allowNull: true },
  loginMethod: { type: DataTypes.ENUM('phone', 'email', 'google', 'facebook'), defaultValue: 'phone' },
});

const Location = sequelize.define('Location', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  region: { type: DataTypes.STRING, allowNull: true },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  // Enhanced location fields
  address: { type: DataTypes.TEXT, allowNull: true },
  latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
  longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },
  postalCode: { type: DataTypes.STRING, allowNull: true },
  country: { type: DataTypes.STRING, defaultValue: 'Uzbekistan' },
  city: { type: DataTypes.STRING, allowNull: true },
  district: { type: DataTypes.STRING, allowNull: true },
  contactPhone: { type: DataTypes.STRING, allowNull: true },
  contactEmail: { type: DataTypes.STRING, allowNull: true },
  workingHours: { type: DataTypes.JSON, allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
});

const Issue = sequelize.define('Issue', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  description: { type: DataTypes.TEXT, allowNull: false },
  status: {
    type: DataTypes.ENUM('pending', 'in_progress', 'redirected', 'completed', 'reopened'),
    allowNull: false, defaultValue: 'pending',
  },
  priority: { type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'), allowNull: false, defaultValue: 'medium' },
  locationId: { type: DataTypes.UUID, allowNull: true },
  assignedStaffId: { type: DataTypes.UUID, allowNull: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  reopenedCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  userConfirmedResolved: { type: DataTypes.BOOLEAN, defaultValue: null },
  completedAt: { type: DataTypes.DATE, allowNull: true },
  reassignedFromStaffId: { type: DataTypes.UUID, allowNull: true },
  categoryId: { type: DataTypes.UUID, allowNull: true },
  // Enhanced issue fields
  title: { type: DataTypes.STRING, allowNull: true },
  anonymous: { type: DataTypes.BOOLEAN, defaultValue: false },
  attachments: { type: DataTypes.JSON, allowNull: true },
  tags: { type: DataTypes.JSON, allowNull: true },
  estimatedResolutionTime: { type: DataTypes.DATE, allowNull: true },
  actualResolutionTime: { type: DataTypes.DATE, allowNull: true },
  satisfactionRating: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 1, max: 5 } },
  satisfactionFeedback: { type: DataTypes.TEXT, allowNull: true },
  isPublic: { type: DataTypes.BOOLEAN, defaultValue: false },
  views: { type: DataTypes.INTEGER, defaultValue: 0 },
  reportedBy: { type: DataTypes.ENUM('user', 'staff', 'anonymous'), defaultValue: 'user' },
  urgencyLevel: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 1, max: 10 } },
  impactLevel: { type: DataTypes.ENUM('low', 'medium', 'high', 'critical'), allowNull: true },
  resolutionMethod: { type: DataTypes.STRING, allowNull: true },
  costInvolved: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  followUpRequired: { type: DataTypes.BOOLEAN, defaultValue: false },
  followUpDate: { type: DataTypes.DATE, allowNull: true },
});

const IssueNote = sequelize.define('IssueNote', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  content: { type: DataTypes.TEXT, allowNull: false },
  isInternal: { type: DataTypes.BOOLEAN, defaultValue: true },
  issueId: { type: DataTypes.UUID, allowNull: false },
  staffId: { type: DataTypes.UUID, allowNull: false },
});

const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  type: {
    type: DataTypes.ENUM('issue_status', 'issue_assigned', 'unmoderated_alert', 'system', 'resolution_confirm'),
    allowNull: false,
  },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
  relatedIssueId: { type: DataTypes.UUID, allowNull: true },
});

const AuditLog = sequelize.define('AuditLog', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: true },
  action: { type: DataTypes.STRING, allowNull: false },
  resource: { type: DataTypes.STRING, allowNull: false },
  resourceId: { type: DataTypes.UUID, allowNull: true },
  details: { type: DataTypes.JSON, allowNull: true },
  ipAddress: { type: DataTypes.STRING, allowNull: true },
});

const Category = sequelize.define('Category', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  nameUz: { type: DataTypes.STRING, allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  icon: { type: DataTypes.STRING, allowNull: true },
  color: { type: DataTypes.STRING, allowNull: true, defaultValue: '#6366f1' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
});

const ChatMessage = sequelize.define('ChatMessage', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  senderId: { type: DataTypes.UUID, allowNull: false },
  receiverId: { type: DataTypes.UUID, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
  issueId: { type: DataTypes.UUID, allowNull: true },
});

const RefreshToken = sequelize.define('RefreshToken', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  token: { type: DataTypes.STRING, allowNull: false, unique: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
  isRevoked: { type: DataTypes.BOOLEAN, defaultValue: false },
  deviceInfo: { type: DataTypes.JSON, allowNull: true },
  ipAddress: { type: DataTypes.STRING, allowNull: true },
  userAgent: { type: DataTypes.STRING, allowNull: true },
});

// File attachment model
const FileAttachment = sequelize.define('FileAttachment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  originalName: { type: DataTypes.STRING, allowNull: false },
  fileName: { type: DataTypes.STRING, allowNull: false },
  filePath: { type: DataTypes.STRING, allowNull: false },
  fileSize: { type: DataTypes.INTEGER, allowNull: false },
  mimeType: { type: DataTypes.STRING, allowNull: false },
  uploadedBy: { type: DataTypes.UUID, allowNull: false },
  issueId: { type: DataTypes.UUID, allowNull: true },
  noteId: { type: DataTypes.UUID, allowNull: true },
  isPublic: { type: DataTypes.BOOLEAN, defaultValue: false },
  downloadCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  thumbnailPath: { type: DataTypes.STRING, allowNull: true },
});

// Email verification model
const EmailVerification = sequelize.define('EmailVerification', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING, allowNull: false },
  token: { type: DataTypes.STRING, allowNull: false, unique: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
});

// Password reset model
const PasswordReset = sequelize.define('PasswordReset', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING, allowNull: false },
  token: { type: DataTypes.STRING, allowNull: false, unique: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
  isUsed: { type: DataTypes.BOOLEAN, defaultValue: false },
  ipAddress: { type: DataTypes.STRING, allowNull: true },
});

// User session model for tracking active sessions
const UserSession = sequelize.define('UserSession', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  sessionToken: { type: DataTypes.STRING, allowNull: false, unique: true },
  deviceInfo: { type: DataTypes.JSON, allowNull: true },
  ipAddress: { type: DataTypes.STRING, allowNull: true },
  userAgent: { type: DataTypes.STRING, allowNull: true },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  lastActivity: { type: DataTypes.DATE, allowNull: false },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
});

// Issue template model for common issues
const IssueTemplate = sequelize.define('IssueTemplate', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  categoryId: { type: DataTypes.UUID, allowNull: true },
  priority: { type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'), defaultValue: 'medium' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
  createdBy: { type: DataTypes.UUID, allowNull: false },
});

// System settings model
const SystemSetting = sequelize.define('SystemSetting', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  key: { type: DataTypes.STRING, allowNull: false, unique: true },
  value: { type: DataTypes.TEXT, allowNull: true },
  description: { type: DataTypes.STRING, allowNull: true },
  type: { type: DataTypes.ENUM('string', 'number', 'boolean', 'json'), defaultValue: 'string' },
  isPublic: { type: DataTypes.BOOLEAN, defaultValue: false },
  updatedBy: { type: DataTypes.UUID, allowNull: true },
});

// Relationships
Location.hasMany(User, { foreignKey: 'locationId', as: 'users' });
User.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

Location.hasMany(Issue, { foreignKey: 'locationId', as: 'issues' });
Issue.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

User.hasMany(Issue, { foreignKey: 'userId', as: 'issues' });
Issue.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Issue, { foreignKey: 'assignedStaffId', as: 'assignedIssues' });
Issue.belongsTo(User, { foreignKey: 'assignedStaffId', as: 'assignedStaff' });

User.hasMany(Issue, { foreignKey: 'reassignedFromStaffId', as: 'reassignedIssues' });
Issue.belongsTo(User, { foreignKey: 'reassignedFromStaffId', as: 'reassignedFromStaff' });

Issue.hasMany(IssueNote, { foreignKey: 'issueId', as: 'notes' });
IssueNote.belongsTo(Issue, { foreignKey: 'issueId', as: 'issue' });
IssueNote.belongsTo(User, { foreignKey: 'staffId', as: 'staff' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(RefreshToken, { foreignKey: 'userId', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Category.hasMany(Issue, { foreignKey: 'categoryId', as: 'issues' });
Issue.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

User.hasMany(ChatMessage, { foreignKey: 'senderId', as: 'sentMessages' });
User.hasMany(ChatMessage, { foreignKey: 'receiverId', as: 'receivedMessages' });
ChatMessage.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
ChatMessage.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });
ChatMessage.belongsTo(Issue, { foreignKey: 'issueId', as: 'issue' });

// File attachments relationships
User.hasMany(FileAttachment, { foreignKey: 'uploadedBy', as: 'uploadedFiles' });
Issue.hasMany(FileAttachment, { foreignKey: 'issueId', as: 'fileAttachments' });
IssueNote.hasMany(FileAttachment, { foreignKey: 'noteId', as: 'fileAttachments' });
FileAttachment.belongsTo(User, { foreignKey: 'uploadedBy', as: 'uploader' });
FileAttachment.belongsTo(Issue, { foreignKey: 'issueId', as: 'issue' });
FileAttachment.belongsTo(IssueNote, { foreignKey: 'noteId', as: 'note' });

// Email verification relationships
User.hasMany(EmailVerification, { foreignKey: 'userId', as: 'emailVerifications' });
EmailVerification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Password reset relationships
User.hasMany(PasswordReset, { foreignKey: 'userId', as: 'passwordResets' });
PasswordReset.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User session relationships
User.hasMany(UserSession, { foreignKey: 'userId', as: 'sessions' });
UserSession.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Issue template relationships
User.hasMany(IssueTemplate, { foreignKey: 'createdBy', as: 'createdTemplates' });
Category.hasMany(IssueTemplate, { foreignKey: 'categoryId', as: 'templates' });
IssueTemplate.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
IssueTemplate.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// System settings relationships
User.hasMany(SystemSetting, { foreignKey: 'updatedBy', as: 'updatedSettings' });
SystemSetting.belongsTo(User, { foreignKey: 'updatedBy', as: 'updater' });

export {
  sequelize,
  Sequelize,
  User,
  Location,
  Issue,
  IssueNote,
  Notification,
  AuditLog,
  RefreshToken,
  Category,
  ChatMessage,
  FileAttachment,
  EmailVerification,
  PasswordReset,
  UserSession,
  IssueTemplate,
  SystemSetting,
};
