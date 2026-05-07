import Joi from 'joi';
import { ValidationError } from './errorHandler.js';

export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const data = source === 'body' ? req.body : 
                 source === 'query' ? req.query : 
                 source === 'params' ? req.params : req.body;
    
    const { error, value } = schema.validate(data, { 
      abortEarly: false,
      stripUnknown: true,
      convert: true
    });
    
    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }));
      
      throw new ValidationError('Validation failed', errors);
    }
    
    // Store validated data back to request
    if (source === 'body') req.body = value;
    else if (source === 'query') req.query = value;
    else if (source === 'params') req.params = value;
    
    next();
  };
};

// Custom validation functions
const phoneValidator = Joi.string().pattern(/^\+?[0-9]{7,15}$/).messages({
  'string.pattern.base': 'Phone number must be 7-15 digits and may start with +'
});

const passwordValidator = Joi.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).messages({
  'string.min': 'Password must be at least 8 characters long',
  'string.max': 'Password must not exceed 128 characters',
  'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, and one number'
});

const uuidValidator = Joi.string().uuid().messages({
  'string.guid': 'Invalid ID format'
});

const emailValidator = Joi.string().email().messages({
  'string.email': 'Please provide a valid email address'
});

export const schemas = {
  register: Joi.object({
    name: Joi.string().trim().min(2).max(100).pattern(/^[a-zA-Z\s'-]+$/).required().messages({
      'string.pattern.base': 'Name can only contain letters, spaces, hyphens, and apostrophes'
    }),
    phone: phoneValidator.required(),
    password: passwordValidator.required(),
    email: emailValidator.optional(),
    locationId: uuidValidator.required(),
  }),

  login: Joi.object({
    phone: phoneValidator.required(),
    password: Joi.string().required().messages({
      'string.empty': 'Password is required'
    }),
    rememberMe: Joi.boolean().optional().default(false)
  }),

  createIssue: Joi.object({
    description: Joi.string().trim().min(10).max(5000).required(),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium'),
    categoryId: uuidValidator.optional(),
    locationId: uuidValidator.optional(),
    attachments: Joi.array().items(Joi.string().uri()).optional().max(5).messages({
      'array.max': 'Maximum 5 attachments allowed'
    })
  }),

  updateIssueStatus: Joi.object({
    status: Joi.string().valid('in_progress', 'completed', 'redirected', 'reopened').required(),
    assignedStaffId: uuidValidator.when('status', { 
      is: 'redirected', 
      then: Joi.required(), 
      otherwise: Joi.optional() 
    }),
    reason: Joi.string().trim().max(1000).when('status', {
      is: 'redirected',
      then: Joi.required(),
      otherwise: Joi.optional()
    })
  }),

  addNote: Joi.object({
    content: Joi.string().trim().min(1).max(2000).required(),
    isInternal: Joi.boolean().default(true),
    attachments: Joi.array().items(Joi.string().uri()).optional().max(3)
  }),

  confirmResolution: Joi.object({
    resolved: Joi.boolean().required(),
    feedback: Joi.string().trim().max(1000).when('resolved', {
      is: false,
      then: Joi.required(),
      otherwise: Joi.optional()
    })
  }),

  createStaff: Joi.object({
    name: Joi.string().trim().min(2).max(100).pattern(/^[a-zA-Z\s'-]+$/).required(),
    email: emailValidator.required(),
    phone: phoneValidator.required(),
    password: passwordValidator.required(),
    locationId: uuidValidator.required(),
    department: Joi.string().trim().max(100).optional(),
    position: Joi.string().trim().max(100).optional()
  }),

  updateStaff: Joi.object({
    name: Joi.string().trim().min(2).max(100).pattern(/^[a-zA-Z\s'-]+$/).optional(),
    email: emailValidator.optional(),
    phone: phoneValidator.optional(),
    password: passwordValidator.optional(),
    locationId: uuidValidator.optional(),
    isActive: Joi.boolean().optional(),
    department: Joi.string().trim().max(100).optional(),
    position: Joi.string().trim().max(100).optional()
  }),

  createLocation: Joi.object({
    name: Joi.string().trim().min(2).max(200).required(),
    region: Joi.string().trim().max(200).optional(),
    address: Joi.string().trim().max(500).optional(),
    coordinates: Joi.object({
      latitude: Joi.number().min(-90).max(90).required(),
      longitude: Joi.number().min(-180).max(180).required()
    }).optional()
  }),

  updateLocation: Joi.object({
    name: Joi.string().trim().min(2).max(200).optional(),
    region: Joi.string().trim().max(200).optional(),
    address: Joi.string().trim().max(500).optional(),
    coordinates: Joi.object({
      latitude: Joi.number().min(-90).max(90).required(),
      longitude: Joi.number().min(-180).max(180).required()
    }).optional(),
    isActive: Joi.boolean().optional()
  }),

  completeOnboarding: Joi.object({
    name: Joi.string().trim().min(2).max(100).pattern(/^[a-zA-Z\s'-]+$/).required(),
    phone: phoneValidator.required(),
    password: passwordValidator.required(),
    locationId: uuidValidator.required(),
    email: emailValidator.optional()
  }),

  createCategory: Joi.object({
    name: Joi.string().trim().min(2).max(200).required(),
    nameUz: Joi.string().trim().max(200).optional(),
    description: Joi.string().trim().max(1000).optional(),
    icon: Joi.string().trim().max(50).optional(),
    color: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).optional(),
    sortOrder: Joi.number().integer().min(0).optional(),
    parentId: uuidValidator.optional()
  }),

  updateCategory: Joi.object({
    name: Joi.string().trim().min(2).max(200).optional(),
    nameUz: Joi.string().trim().max(200).optional(),
    description: Joi.string().trim().max(1000).optional(),
    icon: Joi.string().trim().max(50).optional(),
    color: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).optional(),
    sortOrder: Joi.number().integer().min(0).optional(),
    isActive: Joi.boolean().optional(),
    parentId: uuidValidator.optional()
  }),

  sendMessage: Joi.object({
    receiverId: uuidValidator.required(),
    message: Joi.string().trim().min(1).max(5000).required(),
    issueId: uuidValidator.optional(),
    attachments: Joi.array().items(Joi.string().uri()).optional().max(3)
  }),

  // Query parameter validations
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string().optional(),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc')
  }),

  dateRange: Joi.object({
    startDate: Joi.date().optional(),
    endDate: Joi.date().min(Joi.ref('startDate')).optional().messages({
      'date.min': 'End date must be after start date'
    })
  }),

  // File upload validation
  fileUpload: Joi.object({
    maxSize: Joi.number().integer().min(1024).max(10485760).default(5242880), // 5MB default
    allowedTypes: Joi.array().items(Joi.string()).default(['image/jpeg', 'image/png', 'image/gif', 'application/pdf']),
    maxFiles: Joi.number().integer().min(1).max(10).default(5)
  }),

  // Search validation
  search: Joi.object({
    q: Joi.string().trim().min(1).max(100).required(),
    type: Joi.string().valid('issues', 'users', 'categories').optional(),
    filters: Joi.object().optional()
  })
};
