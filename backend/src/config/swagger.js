import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'WIRM Platform API',
      version: '1.0.0',
      description: 'Women\'s Issue Reporting and Management Platform API Documentation',
      contact: {
        name: 'WIRM Platform Support',
        email: 'support@wirm-platform.com'
      },
      license: {
        name: 'MIT',
        url: process.env.LICENSE_URL || 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: process.env.API_BASE_URL || 'http://localhost:5000',
        description: 'Development server'
      },
      {
        url: 'https://api.wirm-platform.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT access token obtained from login endpoint'
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'refreshToken',
          description: 'HTTP-only refresh token cookie'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'User unique identifier'
            },
            name: {
              type: 'string',
              description: 'User full name',
              example: 'Jane Doe'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'jane.doe@example.com'
            },
            phone: {
              type: 'string',
              description: 'User phone number',
              example: '+1234567890'
            },
            role: {
              type: 'string',
              enum: ['user', 'staff', 'super_admin'],
              description: 'User role'
            },
            locationId: {
              type: 'string',
              format: 'uuid',
              description: 'Location ID'
            },
            isActive: {
              type: 'boolean',
              description: 'Whether user account is active'
            },
            lastLogin: {
              type: 'string',
              format: 'date-time',
              description: 'Last login timestamp'
            },
            onboardingCompleted: {
              type: 'boolean',
              description: 'Whether user completed onboarding'
            },
            avatar: {
              type: 'string',
              description: 'Avatar file path'
            },
            department: {
              type: 'string',
              description: 'Department (for staff)'
            },
            position: {
              type: 'string',
              description: 'Position (for staff)'
            },
            emailVerified: {
              type: 'boolean',
              description: 'Whether email is verified'
            },
            phoneVerified: {
              type: 'boolean',
              description: 'Whether phone is verified'
            }
          }
        },
        Issue: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Issue unique identifier'
            },
            title: {
              type: 'string',
              description: 'Issue title'
            },
            description: {
              type: 'string',
              description: 'Issue description',
              example: 'Street lighting issue on Main Street'
            },
            status: {
              type: 'string',
              enum: ['pending', 'in_progress', 'completed', 'reopened', 'redirected'],
              description: 'Issue status'
            },
            priority: {
              type: 'string',
              enum: ['low', 'medium', 'high', 'urgent'],
              description: 'Issue priority'
            },
            locationId: {
              type: 'string',
              format: 'uuid',
              description: 'Location ID'
            },
            assignedStaffId: {
              type: 'string',
              format: 'uuid',
              description: 'Assigned staff ID'
            },
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'User ID who reported issue'
            },
            categoryId: {
              type: 'string',
              format: 'uuid',
              description: 'Category ID'
            },
            anonymous: {
              type: 'boolean',
              description: 'Whether issue is reported anonymously'
            },
            attachments: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'List of attachment URLs'
            },
            satisfactionRating: {
              type: 'integer',
              minimum: 1,
              maximum: 5,
              description: 'User satisfaction rating (1-5)'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp'
            }
          }
        },
        Location: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Location unique identifier'
            },
            name: {
              type: 'string',
              description: 'Location name',
              example: 'Downtown District'
            },
            region: {
              type: 'string',
              description: 'Region',
              example: 'Central Business District'
            },
            address: {
              type: 'string',
              description: 'Full address'
            },
            latitude: {
              type: 'number',
              description: 'Latitude coordinate'
            },
            longitude: {
              type: 'number',
              description: 'Longitude coordinate'
            },
            isActive: {
              type: 'boolean',
              description: 'Whether location is active'
            }
          }
        },
        Category: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Category unique identifier'
            },
            name: {
              type: 'string',
              description: 'Category name'
            },
            nameUz: {
              type: 'string',
              description: 'Category name in Uzbek'
            },
            description: {
              type: 'string',
              description: 'Category description'
            },
            icon: {
              type: 'string',
              description: 'Icon name or identifier'
            },
            color: {
              type: 'string',
              description: 'Color hex code'
            },
            isActive: {
              type: 'boolean',
              description: 'Whether category is active'
            },
            sortOrder: {
              type: 'integer',
              description: 'Sort order'
            }
          }
        },
        Notification: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Notification unique identifier'
            },
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'User ID'
            },
            title: {
              type: 'string',
              description: 'Notification title',
              example: 'Issue Status Updated'
            },
            message: {
              type: 'string',
              description: 'Notification message',
              example: 'Your issue has been marked as in progress'
            },
            type: {
              type: 'string',
              enum: ['issue_status', 'issue_assigned', 'unmoderated_alert', 'system', 'resolution_confirm'],
              description: 'Notification type'
            },
            isRead: {
              type: 'boolean',
              description: 'Whether notification is read'
            },
            relatedIssueId: {
              type: 'string',
              format: 'uuid',
              description: 'Related issue ID'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp'
            }
          }
        },
        FileAttachment: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'File unique identifier'
            },
            originalName: {
              type: 'string',
              description: 'Original file name'
            },
            fileName: {
              type: 'string',
              description: 'Stored file name'
            },
            fileSize: {
              type: 'integer',
              description: 'File size in bytes'
            },
            mimeType: {
              type: 'string',
              description: 'MIME type'
            },
            uploadedBy: {
              type: 'string',
              format: 'uuid',
              description: 'User ID who uploaded file'
            },
            issueId: {
              type: 'string',
              format: 'uuid',
              description: 'Related issue ID'
            },
            noteId: {
              type: 'string',
              format: 'uuid',
              description: 'Related note ID'
            },
            isPublic: {
              type: 'boolean',
              description: 'Whether file is publicly accessible'
            },
            downloadCount: {
              type: 'integer',
              description: 'Download count'
            },
            thumbnailPath: {
              type: 'string',
              description: 'Thumbnail file path'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Upload timestamp'
            }
          }
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Whether request was successful'
            },
            message: {
              type: 'string',
              description: 'Response message'
            },
            data: {
              type: 'object',
              description: 'Response data'
            },
            errorId: {
              type: 'string',
              description: 'Error ID for troubleshooting'
            },
            details: {
              type: 'object',
              description: 'Additional error details'
            }
          }
        },
        ValidationError: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Validation failed'
            },
            errorId: {
              type: 'string'
            },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                    description: 'Field name'
                  },
                  message: {
                    type: 'string',
                    description: 'Error message'
                  },
                  value: {
                    description: 'Invalid value'
                  }
                }
              }
            }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              description: 'Current page number'
            },
            limit: {
              type: 'integer',
              description: 'Items per page'
            },
            total: {
              type: 'integer',
              description: 'Total number of items'
            },
            pages: {
              type: 'integer',
              description: 'Total number of pages'
            }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Authentication failed',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiResponse'
              },
              example: {
                success: false,
                message: 'Authentication required',
                errorId: 'auth-123'
              }
            }
          }
        },
        ForbiddenError: {
          description: 'Access denied',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiResponse'
              },
              example: {
                success: false,
                message: 'Insufficient permissions',
                errorId: 'perm-456'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiResponse'
              },
              example: {
                success: false,
                message: 'Resource not found',
                errorId: 'notfound-789'
              }
            }
          }
        },
        ValidationError: {
          description: 'Validation failed',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ValidationError'
              }
            }
          }
        },
        RateLimitError: {
          description: 'Too many requests',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiResponse'
              },
              example: {
                success: false,
                message: 'Too many requests, please try again later',
                errorId: 'ratelimit-012'
              }
            }
          }
        },
        ServerError: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiResponse'
              },
              example: {
                success: false,
                message: 'Internal Server Error',
                errorId: 'server-345'
              }
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      },
      {
        cookieAuth: []
      }
    ]
  },
  apis: [
    './src/routes/*.js'
  ]
};

const specs = swaggerJsdoc(options);

export { swaggerUi, specs };
export default specs;
