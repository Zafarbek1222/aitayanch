import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import sharp from 'sharp';
import { FileAttachment, Issue, IssueNote, User } from '../models/index.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { NotFoundError, ValidationError, AuthorizationError } from '../middlewares/errorHandler.js';
import { auditLogger, securityLogger } from '../config/logger.js';

export const fileController = {
  async uploadIssueFiles(req, res, next) {
    try {
      const { issueId } = req.params;
      const files = req.files;

      if (!files || files.length === 0) {
        throw new ValidationError('No files provided');
      }

      // Verify issue exists and user has access
      const issue = await Issue.findByPk(issueId);
      if (!issue) {
        throw new NotFoundError('Issue not found');
      }

      // Check permissions
      if (req.user.role === 'user' && issue.userId !== req.user.id) {
        throw new AuthorizationError('Access denied');
      }

      const uploadedFiles = [];

      for (const file of files) {
        // Generate thumbnail for images
        let thumbnailPath = null;
        if (file.mimetype.startsWith('image/')) {
          thumbnailPath = `thumbnails/${path.basename(file.filename, path.extname(file.filename))}_thumb.jpg`;
          const thumbnailFullPath = path.join(process.env.UPLOAD_PATH || 'uploads', thumbnailPath);
          
          await sharp(file.path)
            .resize(200, 200, { fit: 'cover' })
            .jpeg({ quality: 80 })
            .toFile(thumbnailFullPath);
        }

        const fileAttachment = await FileAttachment.create({
          originalName: file.originalname,
          fileName: file.filename,
          filePath: file.path,
          fileSize: file.size,
          mimeType: file.mimetype,
          uploadedBy: req.user.id,
          issueId,
          thumbnailPath
        });

        uploadedFiles.push(fileAttachment);
      }

      auditLogger('FILES_UPLOADED', 'FileAttachment', {
        count: files.length,
        issueId,
        uploadedBy: req.user.id
      });

      res.status(201).json(
        ApiResponse.success(uploadedFiles, 'Files uploaded successfully')
      );
    } catch (error) {
      // Clean up uploaded files on error
      if (req.files) {
        for (const file of req.files) {
          try {
            await fs.unlink(file.path);
            // Also remove thumbnail if exists
            const thumbnailPath = `thumbnails/${path.basename(file.filename, path.extname(file.filename))}_thumb.jpg`;
            const thumbnailFullPath = path.join(process.env.UPLOAD_PATH || 'uploads', thumbnailPath);
            await fs.unlink(thumbnailFullPath).catch(() => {});
          } catch (cleanupError) {
            // Ignore cleanup errors
          }
        }
      }
      next(error);
    }
  },

  async uploadNoteFiles(req, res, next) {
    try {
      const { noteId } = req.params;
      const files = req.files;

      if (!files || files.length === 0) {
        throw new ValidationError('No files provided');
      }

      // Verify note exists
      const note = await IssueNote.findByPk(noteId);
      if (!note) {
        throw new NotFoundError('Note not found');
      }

      // Check permissions - only staff who created the note can upload files
      if (note.staffId !== req.user.id && req.user.role !== 'super_admin') {
        throw new AuthorizationError('Access denied');
      }

      const uploadedFiles = [];

      for (const file of files) {
        let thumbnailPath = null;
        if (file.mimetype.startsWith('image/')) {
          thumbnailPath = `thumbnails/${path.basename(file.filename, path.extname(file.filename))}_thumb.jpg`;
          const thumbnailFullPath = path.join(process.env.UPLOAD_PATH || 'uploads', thumbnailPath);
          
          await sharp(file.path)
            .resize(200, 200, { fit: 'cover' })
            .jpeg({ quality: 80 })
            .toFile(thumbnailFullPath);
        }

        const fileAttachment = await FileAttachment.create({
          originalName: file.originalname,
          fileName: file.filename,
          filePath: file.path,
          fileSize: file.size,
          mimeType: file.mimetype,
          uploadedBy: req.user.id,
          noteId,
          thumbnailPath
        });

        uploadedFiles.push(fileAttachment);
      }

      auditLogger('NOTE_FILES_UPLOADED', 'FileAttachment', {
        count: files.length,
        noteId,
        uploadedBy: req.user.id
      });

      res.status(201).json(
        ApiResponse.success(uploadedFiles, 'Files uploaded successfully')
      );
    } catch (error) {
      // Clean up uploaded files on error
      if (req.files) {
        for (const file of req.files) {
          try {
            await fs.unlink(file.path);
          } catch (cleanupError) {
            // Ignore cleanup errors
          }
        }
      }
      next(error);
    }
  },

  async uploadAvatar(req, res, next) {
    try {
      if (!req.file) {
        throw new ValidationError('No file provided');
      }

      if (!req.file.mimetype.startsWith('image/')) {
        throw new ValidationError('Only image files are allowed for avatar');
      }

      // Process avatar image
      const avatarPath = `avatars/${req.file.filename}`;
      const avatarFullPath = path.join(process.env.UPLOAD_PATH || 'uploads', avatarPath);
      
      await sharp(req.file.path)
        .resize(300, 300, { fit: 'cover' })
        .jpeg({ quality: 90 })
        .toFile(avatarFullPath);

      // Clean up original file
      await fs.unlink(req.file.path);

      // Update user's avatar
      await req.user.update({ avatar: avatarPath });

      auditLogger('AVATAR_UPDATED', 'User', {
        userId: req.user.id,
        avatarPath
      });

      res.json(
        ApiResponse.success({ avatarPath }, 'Avatar uploaded successfully')
      );
    } catch (error) {
      // Clean up uploaded file on error
      if (req.file) {
        try {
          await fs.unlink(req.file.path);
        } catch (cleanupError) {
          // Ignore cleanup errors
        }
      }
      next(error);
    }
  },

  async getFileInfo(req, res, next) {
    try {
      const { id } = req.params;
      
      const file = await FileAttachment.findByPk(id, {
        include: [
          { model: User, as: 'uploader', attributes: ['id', 'name'] },
          { model: Issue, as: 'issue', attributes: ['id', 'title'] }
        ]
      });

      if (!file) {
        throw new NotFoundError('File not found');
      }

      // Check permissions
      if (req.user.role === 'user') {
        // Users can only access files from their own issues or public files
        if (file.issueId) {
          const issue = await Issue.findByPk(file.issueId);
          if (issue && issue.userId !== req.user.id && !file.isPublic) {
            throw new AuthorizationError('Access denied');
          }
        }
      }

      res.json(
        ApiResponse.success(file, 'File info retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  },

  async downloadFile(req, res, next) {
    try {
      const { id } = req.params;
      
      const file = await FileAttachment.findByPk(id);

      if (!file) {
        throw new NotFoundError('File not found');
      }

      // Check permissions
      if (req.user.role === 'user') {
        if (file.issueId) {
          const issue = await Issue.findByPk(file.issueId);
          if (issue && issue.userId !== req.user.id && !file.isPublic) {
            throw new AuthorizationError('Access denied');
          }
        }
      }

      // Check if file exists
      try {
        await fs.access(file.filePath);
      } catch (error) {
        throw new NotFoundError('File not found on disk');
      }

      // Increment download count
      await file.increment('downloadCount');

      // Log download
      auditLogger('FILE_DOWNLOADED', 'FileAttachment', {
        fileId: file.id,
        downloadedBy: req.user.id,
        originalName: file.originalName
      });

      // Set headers and send file
      res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
      res.setHeader('Content-Type', file.mimeType);
      res.sendFile(path.resolve(file.filePath));
    } catch (error) {
      next(error);
    }
  },

  async getThumbnail(req, res, next) {
    try {
      const { id } = req.params;
      
      const file = await FileAttachment.findByPk(id);

      if (!file || !file.thumbnailPath) {
        throw new NotFoundError('Thumbnail not found');
      }

      // Check permissions (same as download)
      if (req.user.role === 'user') {
        if (file.issueId) {
          const issue = await Issue.findByPk(file.issueId);
          if (issue && issue.userId !== req.user.id && !file.isPublic) {
            throw new AuthorizationError('Access denied');
          }
        }
      }

      const thumbnailPath = path.join(process.env.UPLOAD_PATH || 'uploads', file.thumbnailPath);
      
      // Check if thumbnail exists
      try {
        await fs.access(thumbnailPath);
      } catch (error) {
        throw new NotFoundError('Thumbnail not found on disk');
      }

      res.setHeader('Content-Type', 'image/jpeg');
      res.sendFile(path.resolve(thumbnailPath));
    } catch (error) {
      next(error);
    }
  },

  async deleteFile(req, res, next) {
    try {
      const { id } = req.params;
      
      const file = await FileAttachment.findByPk(id);

      if (!file) {
        throw new NotFoundError('File not found');
      }

      // Check permissions - only uploader or super admin can delete
      if (file.uploadedBy !== req.user.id && req.user.role !== 'super_admin') {
        throw new AuthorizationError('Access denied');
      }

      // Delete physical files
      try {
        await fs.unlink(file.filePath);
        if (file.thumbnailPath) {
          const thumbnailPath = path.join(process.env.UPLOAD_PATH || 'uploads', file.thumbnailPath);
          await fs.unlink(thumbnailPath).catch(() => {});
        }
      } catch (error) {
        securityLogger('FILE_DELETE_ERROR', {
          fileId: file.id,
          error: error.message,
          userId: req.user.id
        });
      }

      // Delete database record
      await file.destroy();

      auditLogger('FILE_DELETED', 'FileAttachment', {
        fileId: file.id,
        originalName: file.originalName,
        deletedBy: req.user.id
      });

      res.json(
        ApiResponse.success(null, 'File deleted successfully')
      );
    } catch (error) {
      next(error);
    }
  },

  async getUserFiles(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const offset = (page - 1) * limit;

      const { count, rows: files } = await FileAttachment.findAndCountAll({
        where: { uploadedBy: req.user.id },
        include: [
          { model: Issue, as: 'issue', attributes: ['id', 'title'] },
          { model: IssueNote, as: 'note', attributes: ['id', 'content'] }
        ],
        order: [['createdAt', 'DESC']],
        limit,
        offset
      });

      res.json(
        ApiResponse.success({
          files,
          pagination: {
            page,
            limit,
            total: count,
            pages: Math.ceil(count / limit)
          }
        }, 'Files retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }
};
