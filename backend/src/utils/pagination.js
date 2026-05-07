import { Op } from 'sequelize';

export const getPagination = (page, limit) => {
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
  const offset = (pageNum - 1) * limitNum;
  return { limit: limitNum, offset, page: pageNum };
};

export const buildSearchQuery = (searchFields, searchTerm) => {
  if (!searchTerm || !searchFields.length) return {};
  return {
    [Op.or]: searchFields.map((field) => ({
      [field]: { [Op.like]: `%${searchTerm}%` },
    })),
  };
};

export const buildFilterQuery = (filters) => {
  const query = {};
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') {
      query[key] = value;
    }
  }
  return query;
};
