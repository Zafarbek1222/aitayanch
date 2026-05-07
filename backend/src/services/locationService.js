import { Location } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getPagination, buildSearchQuery } from '../utils/pagination.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const locationService = {
  async getAllLocations(page, limit, search) {
    const { limit: l, offset, page: p } = getPagination(page, limit);
    const searchQuery = buildSearchQuery(['name', 'region'], search);

    const { rows, count } = await Location.findAndCountAll({
      where: { ...searchQuery, isActive: true },
      limit: l,
      offset,
      order: [['name', 'ASC']],
    });

    return ApiResponse.paginated(rows, p, l, count);
  },

  async getActiveLocations() {
    return await Location.findAll({
      where: { isActive: true },
      order: [['name', 'ASC']],
    });
  },

  async createLocation(data) {
    const existing = await Location.findOne({ where: { name: data.name } });
    if (existing) throw new AppError('Manzil allaqachon mavjud', 409);
    return await Location.create(data);
  },

  async updateLocation(locationId, data) {
    const location = await Location.findByPk(locationId);
    if (!location) throw new AppError('Manzil topilmadi', 404);
    await location.update(data);
    return location;
  },

  async deleteLocation(locationId) {
    const location = await Location.findByPk(locationId);
    if (!location) throw new AppError('Manzil topilmadi', 404);
    await location.update({ isActive: false });
    return { message: 'Location deactivated successfully' };
  },
};
