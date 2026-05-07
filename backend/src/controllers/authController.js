import { authService } from '../services/authService.js';
import { generateTokens, refreshAccessToken, logout } from '../middlewares/auth.js';
import { ApiResponse } from '../utils/apiResponse.js';
import config from '../config/index.js';

export const authController = {
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: config.nodeEnv === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.status(201).json(ApiResponse.success({ accessToken: result.accessToken, user: result.user }, 'Registration successful', 201));
    } catch (error) { next(error); }
  },

  async login(req, res, next) {
    try {
      const { phone, password } = req.body;
      const result = await authService.login(phone, password);
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: config.nodeEnv === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.json(ApiResponse.success({ accessToken: result.accessToken, user: result.user }, 'Login successful'));
    } catch (error) { next(error); }
  },

  async refreshToken(req, res, next) {
    try { await refreshAccessToken(req, res); } catch (error) { next(error); }
  },

  async logoutUser(req, res, next) {
    try { await logout(req, res); } catch (error) { next(error); }
  },

  async completeOnboarding(req, res, next) {
    try {
      const result = await authService.completeOnboarding(req.user.id, req.body);
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: config.nodeEnv === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.json(ApiResponse.success({ accessToken: result.accessToken, user: result.user }, 'Onboarding completed'));
    } catch (error) { next(error); }
  },

  async seed(req, res, next) {
    try {
      const result = await authService.seedDefaultUsers();
      res.json(ApiResponse.success(result, 'Default users seeded successfully'));
    } catch (error) { next(error); }
  },
};
