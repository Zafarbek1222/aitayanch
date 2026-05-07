import { userService } from '../services/userService.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const userController = {
  async getProfile(req, res, next) {
    try {
      const user = await userService.getProfile(req.user.id);
      res.json(ApiResponse.success(user));
    } catch (error) { next(error); }
  },

  async updateProfile(req, res, next) {
    try {
      const user = await userService.updateProfile(req.user.id, req.body);
      res.json(ApiResponse.success(user, 'Profile updated'));
    } catch (error) { next(error); }
  },

  async getAllUsers(req, res, next) {
    try {
      const { page, limit, search, ...filters } = req.query;
      const result = await userService.getAllUsers(page, limit, search, filters);
      res.json(result);
    } catch (error) { next(error); }
  },

  async getUserById(req, res, next) {
    try {
      const user = await userService.getUserById(req.params.id);
      res.json(ApiResponse.success(user));
    } catch (error) { next(error); }
  },

  async getStaffMembers(req, res, next) {
    try {
      const { page, limit, search } = req.query;
      const result = await userService.getStaffMembers(page, limit, search);
      res.json(result);
    } catch (error) { next(error); }
  },

  async createStaff(req, res, next) {
    try {
      const staff = await userService.createStaff(req.body);
      res.status(201).json(ApiResponse.success(staff, 'Staff created', 201));
    } catch (error) { next(error); }
  },

  async updateStaff(req, res, next) {
    try {
      const staff = await userService.updateStaff(req.params.id, req.body, req.user.id);
      res.json(ApiResponse.success(staff, 'Staff updated'));
    } catch (error) { next(error); }
  },

  async deleteStaff(req, res, next) {
    try {
      const result = await userService.deleteStaff(req.params.id);
      res.json(ApiResponse.success(result, 'Staff deleted'));
    } catch (error) { next(error); }
  },
};
