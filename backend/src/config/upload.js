import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
import logger, { securityLogger } from './logger.js';

// Ensure upload directories exist
const createUploadDirs = () => {
  const dirs = [
    'uploads',
    'uploads/attachments',
    'uploads/images',
    'uploads/documents',
    'uploads/temp'
  ];
  
  dirs.forEach(dir => {
    const fullPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });
};

createUploadDirs();

// File type configurations
const fileConfig = {
  images: {
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    maxSize: 5 * 1024 * 1024, // 5MB
    destination: 'uploads/images'
  },
  documents: {
    allowedTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    maxSize: 10 * 1024 * 1024, // 10MB
    destination: 'uploads/documents'
  },
  attachments: {
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'text/plain'],
    maxSize: 8 * 1024 * 1024, // 8MB
    destination: 'uploads/attachments'
  }
};

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const fileType = determineFileType(file);
    const config = fileConfig[fileType] || fileConfig.attachments;
    const uploadPath = path.join(process.cwd(), config.destination);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    const sanitizedName = name.replace(/[^a-zA-Z0-9-_]/g, '_');
    cb(null, `${sanitizedName}-${uniqueSuffix}${ext}`);
  }
});

// File filter
const fileFilter = async (req, file, cb) => {
  try {
    // Determine file category from mimetype
    const category = determineFileType(file);
    const config = fileConfig[category] || fileConfig.attachments;

    // Check if file mimetype is allowed
    if (!config.allowedTypes.includes(file.mimetype)) {
      securityLogger('FILE_TYPE_REJECTED', {
        originalName: file.originalname,
        mimeType: file.mimetype,
        ip: req.ip,
        userId: req.user?.id
      });
      return cb(new Error(`File type ${file.mimetype} is not allowed`), false);
    }

    // Try to verify actual file content using file-type (dynamic import for ESM compat)
    try {
      const { fileTypeFromBuffer } = await import('file-type');
      if (file.buffer) {
        const detected = await fileTypeFromBuffer(file.buffer);
        if (detected && !config.allowedTypes.includes(detected.mime)) {
          securityLogger('FILE_TYPE_MISMATCH', {
            originalName: file.originalname,
            declaredMime: file.mimetype,
            detectedMime: detected.mime,
            ip: req.ip,
            userId: req.user?.id
          });
          return cb(new Error(`File content type ${detected.mime} does not match declared type`), false);
        }
      }
    } catch {
      // file-type not available or can't read buffer — skip deep check
    }

    // Add file info to request for later processing
    req.fileInfo = {
      originalName: file.originalname,
      mimeType: file.mimetype,
      category,
      size: file.size
    };

    cb(null, true);
  } catch (error) {
    logger.error('File filter error:', error);
    cb(new Error('File validation failed'), false);
  }
};

// Helper function to determine file category
const determineFileType = (file) => {
  const mimeType = file.mimetype;
  
  if (mimeType.startsWith('image/')) {
    return 'images';
  } else if (mimeType.includes('pdf') || mimeType.includes('word') || mimeType.includes('document')) {
    return 'documents';
  } else {
    return 'attachments';
  }
};

// Image processing middleware
const processImage = async (req, res, next) => {
  if (!req.file || !req.fileInfo.category === 'images') {
    return next();
  }
  
  try {
    const { path: filePath, filename } = req.file;
    const outputPath = path.join(path.dirname(filePath), 'processed-' + filename);
    
    // Process image: resize, compress, and optimize
    await sharp(filePath)
      .resize(1200, 1200, { 
        fit: 'inside',
        withoutEnlargement: true 
      })
      .jpeg({ 
        quality: 80,
        progressive: true 
      })
      .toFile(outputPath);
    
    // Replace original with processed image
    fs.unlinkSync(filePath);
    fs.renameSync(outputPath, filePath);
    
    // Update file info
    req.fileInfo.processed = true;
    req.fileInfo.originalSize = req.file.size;
    req.file.size = fs.statSync(filePath).size;
    
    logger.info('Image processed successfully', {
      originalName: req.file.originalname,
      originalSize: req.fileInfo.originalSize,
      processedSize: req.file.size,
      compression: Math.round((1 - req.file.size / req.fileInfo.originalSize) * 100) + '%'
    });
    
    next();
  } catch (error) {
    logger.error('Image processing error:', error);
    // Don't fail the request if processing fails
    next();
  }
};

// Multer configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB global limit
    files: 5 // Maximum 5 files per request
  }
});

// Upload middleware for different file types
export const uploadSingle = (fieldName, fileType = 'attachments') => {
  return [
    upload.single(fieldName),
    processImage,
    (req, res, next) => {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }
      
      // Return file information
      req.fileInfo = {
        ...req.fileInfo,
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size
      };
      
      next();
    }
  ];
};

export const uploadMultiple = (fieldName, maxCount = 5, fileType = 'attachments') => {
  return [
    upload.array(fieldName, maxCount),
    async (req, res, next) => {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No files uploaded'
        });
      }
      
      // Process each file
      const processedFiles = [];
      
      for (const file of req.files) {
        try {
          if (file.mimetype.startsWith('image/')) {
            // Process image
            const outputPath = path.join(path.dirname(file.path), 'processed-' + file.filename);
            await sharp(file.path)
              .resize(1200, 1200, { 
                fit: 'inside',
                withoutEnlargement: true 
              })
              .jpeg({ 
                quality: 80,
                progressive: true 
              })
              .toFile(outputPath);
            
            fs.unlinkSync(file.path);
            fs.renameSync(outputPath, file.path);
          }
          
          processedFiles.push({
            filename: file.filename,
            originalName: file.originalname,
            path: file.path,
            size: file.size,
            mimeType: file.mimetype
          });
        } catch (error) {
          logger.error('Error processing file:', error);
        }
      }
      
      req.uploadedFiles = processedFiles;
      next();
    }
  ];
};

// File serving middleware
export const serveFile = (req, res) => {
  const { filename } = req.params;
  const filePath = path.join(process.cwd(), 'uploads', filename);
  
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      success: false,
      message: 'File not found'
    });
  }
  
  // Get file info
  const stats = fs.statSync(filePath);
  const ext = path.extname(filename).toLowerCase();
  
  // Set appropriate content type
  const contentTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.txt': 'text/plain'
  };
  
  const contentType = contentTypes[ext] || 'application/octet-stream';
  
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', stats.size);
  res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year cache
  
  const fileStream = fs.createReadStream(filePath);
  fileStream.pipe(res);
};

// File cleanup utility
export const cleanupOldFiles = (maxAge = 30 * 24 * 60 * 60 * 1000) => { // 30 days
  const uploadsDir = path.join(process.cwd(), 'uploads');
  
  const cleanup = (dir) => {
    if (!fs.existsSync(dir)) return;
    
    const files = fs.readdirSync(dir);
    const now = Date.now();
    
    files.forEach(file => {
      const filePath = path.join(dir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isFile() && now - stats.mtime.getTime() > maxAge) {
        fs.unlinkSync(filePath);
        logger.info('Cleaned up old file:', { file, age: Math.round((now - stats.mtime.getTime()) / (24 * 60 * 60 * 1000)) + ' days' });
      } else if (stats.isDirectory()) {
        cleanup(filePath);
      }
    });
  };
  
  cleanup(uploadsDir);
};

export default upload;
