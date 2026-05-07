import { Category, Issue } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getPagination, buildSearchQuery } from '../utils/pagination.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const categoryService = {
  async getAllCategories(page, limit, search) {
    const { limit: l, offset, page: p } = getPagination(page, limit);
    const searchQuery = buildSearchQuery(['name', 'nameUz'], search);

    const { rows, count } = await Category.findAndCountAll({
      where: { ...searchQuery, isActive: true },
      limit: l,
      offset,
      order: [['sortOrder', 'ASC'], ['name', 'ASC']],
      include: [{
        model: Issue,
        as: 'issues',
        attributes: ['id'],
      }],
    });

    // Attach issue count to each category
    const categoriesWithCount = rows.map(cat => {
      const data = cat.toJSON();
      data.issueCount = data.issues ? data.issues.length : 0;
      delete data.issues;
      return data;
    });

    return ApiResponse.paginated(categoriesWithCount, p, l, count);
  },

  async getActiveCategories() {
    return await Category.findAll({
      where: { isActive: true },
      order: [['sortOrder', 'ASC'], ['name', 'ASC']],
      include: [{
        model: Issue,
        as: 'issues',
        attributes: ['id'],
      }],
    }).then(categories => categories.map(cat => {
      const data = cat.toJSON();
      data.issueCount = data.issues ? data.issues.length : 0;
      delete data.issues;
      return data;
    }));
  },

  async getCategoryById(categoryId) {
    const category = await Category.findByPk(categoryId, {
      include: [{
        model: Issue,
        as: 'issues',
        attributes: ['id', 'description', 'status', 'priority', 'createdAt'],
      }],
    });
    if (!category) throw new AppError('Kategoriya topilmadi', 404);
    return category;
  },

  async createCategory(data) {
    const existing = await Category.findOne({ where: { name: data.name } });
    if (existing) throw new AppError('Bu nomdagi kategoriya allaqachon mavjud', 409);

    const existingUz = data.nameUz ? await Category.findOne({ where: { nameUz: data.nameUz } }) : null;
    if (existingUz) throw new AppError('Bu oʻzbek nomdagi kategoriya allaqachon mavjud', 409);

    return await Category.create(data);
  },

  async updateCategory(categoryId, data) {
    const category = await Category.findByPk(categoryId);
    if (!category) throw new AppError('Kategoriya topilmadi', 404);

    if (data.name && data.name !== category.name) {
      const existing = await Category.findOne({ where: { name: data.name } });
      if (existing) throw new AppError('Bu nomdagi kategoriya allaqachon mavjud', 409);
    }

    if (data.nameUz && data.nameUz !== category.nameUz) {
      const existingUz = await Category.findOne({ where: { nameUz: data.nameUz } });
      if (existingUz) throw new AppError('Bu oʻzbek nomdagi kategoriya allaqachon mavjud', 409);
    }

    await category.update(data);
    return category;
  },

  async deleteCategory(categoryId) {
    const category = await Category.findByPk(categoryId);
    if (!category) throw new AppError('Kategoriya topilmadi', 404);

    // Check if category has active issues
    const issueCount = await Issue.count({ where: { categoryId, status: ['pending', 'in_progress'] } });
    if (issueCount > 0) {
      throw new AppError(`${issueCount} ta faol muammosi boʻlgan kategoriyani oʻchirib boʻlmaydi. Avval muammolarni qayta biriktiring.`, 400);
    }

    await category.update({ isActive: false });
    return { message: 'Category deactivated successfully' };
  },

  async getCategoryStats() {
    const categories = await Category.findAll({
      where: { isActive: true },
      attributes: ['id', 'name', 'nameUz', 'color', 'icon'],
      include: [{
        model: Issue,
        as: 'issues',
        attributes: ['id', 'status'],
      }],
      order: [['sortOrder', 'ASC'], ['name', 'ASC']],
    });

    return categories.map(cat => {
      const data = cat.toJSON();
      const issues = data.issues || [];
      return {
        id: data.id,
        name: data.name,
        nameUz: data.nameUz,
        color: data.color,
        icon: data.icon,
        totalIssues: issues.length,
        pendingIssues: issues.filter(i => i.status === 'pending').length,
        inProgressIssues: issues.filter(i => i.status === 'in_progress').length,
        completedIssues: issues.filter(i => i.status === 'completed').length,
      };
    });
  },
};
