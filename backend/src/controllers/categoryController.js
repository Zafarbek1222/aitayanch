import { categoryService } from '../services/categoryService.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const categoryController = {
  async getAllCategories(req, res, next) {
    try {
      const { page, limit, search } = req.query;
      const result = await categoryService.getAllCategories(page, limit, search);
      res.json(result);
    } catch (error) { next(error); }
  },

  async getActiveCategories(req, res, next) {
    try {
      const categories = await categoryService.getActiveCategories();
      res.json(ApiResponse.success(categories));
    } catch (error) { next(error); }
  },

  async getCategoryById(req, res, next) {
    try {
      const category = await categoryService.getCategoryById(req.params.id);
      res.json(ApiResponse.success(category));
    } catch (error) { next(error); }
  },

  async createCategory(req, res, next) {
    try {
      const category = await categoryService.createCategory(req.body);
      res.status(201).json(ApiResponse.success(category, 'Category created', 201));
    } catch (error) { next(error); }
  },

  async updateCategory(req, res, next) {
    try {
      const category = await categoryService.updateCategory(req.params.id, req.body);
      res.json(ApiResponse.success(category, 'Category updated'));
    } catch (error) { next(error); }
  },

  async deleteCategory(req, res, next) {
    try {
      const result = await categoryService.deleteCategory(req.params.id);
      res.json(ApiResponse.success(result));
    } catch (error) { next(error); }
  },

  async getCategoryStats(req, res, next) {
    try {
      const stats = await categoryService.getCategoryStats();
      res.json(ApiResponse.success(stats));
    } catch (error) { next(error); }
  },
};
