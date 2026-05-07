import { Op } from 'sequelize';
import { User, Issue, Location } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getPagination, buildSearchQuery, buildFilterQuery } from '../utils/pagination.js';
import { ApiResponse } from '../utils/apiResponse.js';
import bcrypt from 'bcryptjs';

const BCRYPT_SALT_ROUNDS = 10;

export const userService = {
  async getProfile(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [{ model: Location, as: 'location' }],
    });
    if (!user) throw new AppError('Foydalanuvchi topilmadi', 404);
    return user;
  },

  async updateProfile(userId, data) {
    const user = await User.findByPk(userId);
    if (!user) throw new AppError('Foydalanuvchi topilmadi', 404);

    if (data.password) {
      data.password = await bcrypt.hash(data.password, BCRYPT_SALT_ROUNDS);
    }
    await user.update(data);
    const userObj = user.toJSON();
    delete userObj.password;
    return userObj;
  },

  async getAllUsers(page, limit, search, filters) {
    const { limit: l, offset, page: p } = getPagination(page, limit);
    const searchQuery = buildSearchQuery(['name', 'phone', 'email'], search);
    const filterQuery = buildFilterQuery(filters);

    const { rows, count } = await User.findAndCountAll({
      where: { ...searchQuery, ...filterQuery, role: 'user' },
      attributes: { exclude: ['password'] },
      include: [{ model: Location, as: 'location' }],
      limit: l,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return ApiResponse.paginated(rows, p, l, count);
  },

  async getUserById(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Location, as: 'location' },
        { model: Issue, as: 'issues', limit: 10, order: [['createdAt', 'DESC']] },
      ],
    });
    if (!user) throw new AppError('Foydalanuvchi topilmadi', 404);
    return user;
  },

  async getStaffMembers(page, limit, search) {
    const { limit: l, offset, page: p } = getPagination(page, limit);
    const searchQuery = buildSearchQuery(['name', 'phone', 'email'], search);

    const { rows, count } = await User.findAndCountAll({
      where: { ...searchQuery, role: 'staff' },
      attributes: { exclude: ['password'] },
      include: [{ model: Location, as: 'location' }],
      limit: l,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return ApiResponse.paginated(rows, p, l, count);
  },

  async createStaff(data) {
    const existing = await User.findOne({ where: { [Op.or]: [{ phone: data.phone }, { email: data.email }] } });
    if (existing) throw new AppError('Telefon raqami yoki email allaqachon ishlatilmoqda', 409);

    const hashedPassword = await bcrypt.hash(data.password, BCRYPT_SALT_ROUNDS);
    const staff = await User.create({ ...data, password: hashedPassword, role: 'staff', onboardingCompleted: true });
    const staffObj = staff.toJSON();
    delete staffObj.password;
    return staffObj;
  },

  async updateStaff(staffId, data, adminId) {
    const staff = await User.findByPk(staffId);
    if (!staff) throw new AppError('Xodim topilmadi', 404);
    if (staff.role !== 'staff') throw new AppError('Tanlangan foydalanuvchi xodim emas', 400);

    if (data.password) {
      data.password = await bcrypt.hash(data.password, BCRYPT_SALT_ROUNDS);
    }
    await staff.update(data);
    const staffObj = staff.toJSON();
    delete staffObj.password;
    return staffObj;
  },

  async deleteStaff(staffId) {
    const staff = await User.findByPk(staffId);
    if (!staff) throw new AppError('Xodim topilmadi', 404);
    if (staff.role !== 'staff') throw new AppError('Tanlangan foydalanuvchi xodim emas', 400);

    // Reassign or unassign issues
    await Issue.update({ assignedStaffId: null }, { where: { assignedStaffId: staffId } });
    await staff.destroy();
    return { message: 'Staff deleted successfully' };
  },

  async getActiveUserCount() {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return await User.count({ where: { role: 'user', lastLogin: { [Op.gte]: sevenDaysAgo } } });
  },
};
