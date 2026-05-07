import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { fileController } from '../controllers/fileController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate, schemas } from '../middlewares/validation.js';
import { auditLog } from '../middlewares/auditLogger.js';
import { securityLogger } from '../config/logger.js';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || 'uploads';
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    securityLogger('INVALID_FILE_TYPE', {
      mimetype: file.mimetype,
      originalname: file.originalname,
      ip: req.ip,
      userId: req.user?.id
    });
    cb(new Error('Invalid file type'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 5 // Max 5 files
  }
});

// Upload files for issues
router.post('/upload/issue/:issueId', 
  authenticate, 
  authorize('user', 'staff', 'super_admin'),
  upload.array('files', 5),
  validate(schemas.fileUpload, 'body'),
  auditLog('UPLOAD_FILES', 'FileAttachment'),
  fileController.uploadIssueFiles
);

// Upload files for notes
router.post('/upload/note/:noteId', 
  authenticate, 
  authorize('staff', 'super_admin'),
  upload.array('files', 3),
  validate(schemas.fileUpload, 'body'),
  auditLog('UPLOAD_NOTE_FILES', 'FileAttachment'),
  fileController.uploadNoteFiles
);

// Upload user avatar
router.post('/upload/avatar', 
  authenticate,
  upload.single('avatar'),
  fileController.uploadAvatar
);

// Get file info
router.get('/:id', 
  authenticate,
  fileController.getFileInfo
);

// Download file
router.get('/:id/download', 
  authenticate,
  fileController.downloadFile
);

// Get file thumbnail
router.get('/:id/thumbnail', 
  authenticate,
  fileController.getThumbnail
);

// Delete file
router.delete('/:id', 
  authenticate,
  auditLog('DELETE_FILE', 'FileAttachment'),
  fileController.deleteFile
);

// Get user's uploaded files
router.get('/my/files', 
  authenticate,
  fileController.getUserFiles
);

export default router;
