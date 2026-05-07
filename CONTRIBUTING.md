# Contributing to WIRM Platform

Thank you for your interest in contributing to the Women's Issue Reporting and Management Platform! This document provides guidelines and information for contributors.

## Getting Started

### Prerequisites
- Node.js v18+
- npm or yarn
- Git
- Docker (optional, for containerized development)

### Development Setup

1. **Fork the repository**
   ```bash
   git clone https://github.com/your-username/wirm-platform.git
   cd wirm-platform
   ```

2. **Install dependencies**
   ```bash
   # Backend
   cd backend
   npm install
   npm run db:migrate
   npm run db:seed

   # Frontend
   cd ../frontend
   npm install
   ```

3. **Start development servers**
   ```bash
   # Backend (in terminal 1)
   cd backend
   npm run dev

   # Frontend (in terminal 2)
   cd frontend
   npm run dev
   ```

## Development Workflow

### 1. Create a Branch
```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

### 2. Make Changes
- Follow the existing code style and patterns
- Add tests for new functionality
- Update documentation if needed

### 3. Run Tests
```bash
# Backend tests
cd backend
npm run test

# Frontend tests
cd frontend
npm run test

# Linting
npm run lint
```

### 4. Commit Changes
Use conventional commit messages:
```bash
git commit -m "feat: add user authentication"
git commit -m "fix: resolve issue status update bug"
git commit -m "docs: update API documentation"
```

### 5. Push and Create PR
```bash
git push origin feature/your-feature-name
```

## Code Standards

### Backend (Node.js/Express)
- Use ES6+ modules and syntax
- Follow RESTful API conventions
- Add proper error handling
- Include input validation with Joi
- Write meaningful tests with Jest

### Frontend (React/Vite)
- Use functional components with hooks
- Follow React best practices
- Use Tailwind CSS for styling
- Include accessibility features
- Write component tests with Vitest

### General Guidelines
- Keep code DRY (Don't Repeat Yourself)
- Write clear, descriptive comments
- Use meaningful variable and function names
- Keep functions small and focused
- Follow existing folder structure

## Testing

### Backend Testing
```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Frontend Testing
```bash
# Run all tests
npm run test

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### Test Coverage Requirements
- Aim for at least 70% code coverage
- Test critical paths and edge cases
- Include integration tests for API endpoints
- Test user interactions in frontend components

## Pull Request Process

### PR Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review of the code
- [ ] Code builds successfully without errors
- [ ] All tests pass
- [ ] Added or updated documentation
- [ ] Added tests for new functionality
- [ ] No breaking changes (or clearly documented)

### PR Template
```markdown
## Description
Brief description of changes made.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots for UI changes.

## Additional Notes
Any additional information for reviewers.
```

## Issue Reporting

### Bug Reports
Use the GitHub issue tracker with:
- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Environment details
- Screenshots if applicable

### Feature Requests
- Clear description of the feature
- Use case and motivation
- Implementation suggestions (optional)

## Code Review Process

### Reviewers
- At least one maintainer must review PRs
- Focus on code quality, security, and performance
- Provide constructive feedback
- Ensure tests are adequate

### Author Responsibilities
- Address review feedback promptly
- Update code based on suggestions
- Answer questions about implementation
- Keep PR updated with latest changes

## Security Considerations

- Never commit sensitive information (API keys, passwords)
- Follow secure coding practices
- Report security vulnerabilities privately
- Keep dependencies updated

## Release Process

1. Update version numbers in package.json files
2. Update CHANGELOG.md
3. Create release tag
4. Deploy to production
5. Monitor for issues

## Community Guidelines

### Code of Conduct
- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Avoid personal attacks or criticism

### Getting Help
- Check existing documentation and issues
- Ask questions in discussions
- Join community channels (if available)
- Be patient with volunteer maintainers

## Recognition

Contributors are recognized in:
- README.md contributors section
- Release notes
- Annual contributor highlights

Thank you for contributing to WIRM Platform! Your help makes this platform better for everyone.
