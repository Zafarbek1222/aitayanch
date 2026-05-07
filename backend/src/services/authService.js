import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { User, RefreshToken } from '../models/index.js';
import { generateTokens } from '../middlewares/auth.js';
import { AppError } from '../middlewares/errorHandler.js';

const BCRYPT_SALT_ROUNDS = 10;

export const authService = {
  async register(data) {
    const existingUser = await User.findOne({ where: { phone: data.phone } });
    if (existingUser) {
      throw new AppError('Telefon raqami allaqachon roʻyxatdan oʻtgan', 409);
    }

    const hashedPassword = await bcrypt.hash(data.password, BCRYPT_SALT_ROUNDS);
    const user = await User.create({
      ...data,
      password: hashedPassword,
      role: 'user',
      onboardingCompleted: true,
    });

    const tokens = await generateTokens(user);
    const userObj = user.toJSON();
    delete userObj.password;

    return { ...tokens, user: userObj };
  },

  async login(phone, password) {
    const user = await User.findOne({ where: { phone } });
    if (!user) {
      throw new AppError('Notoʻgʻri maʼlumotlar', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Notoʻgʻri maʼlumotlar', 401);
    }

    if (!user.isActive) {
      throw new AppError('Hisob oʻchirilgan', 403);
    }

    await user.update({ lastLogin: new Date() });
    const tokens = await generateTokens(user);
    const userObj = user.toJSON();
    delete userObj.password;

    return { ...tokens, user: userObj };
  },

  async completeOnboarding(userId, data) {
    const user = await User.findByPk(userId);
    if (!user) throw new AppError('Foydalanuvchi topilmadi', 404);

    const existingPhone = await User.findOne({ where: { phone: data.phone, id: { [Op.ne]: userId } } });
    if (existingPhone) throw new AppError('Telefon raqami allaqachon ishlatilmoqda', 409);

    const hashedPassword = await bcrypt.hash(data.password, BCRYPT_SALT_ROUNDS);
    await user.update({
      name: data.name,
      phone: data.phone,
      password: hashedPassword,
      locationId: data.locationId,
      onboardingCompleted: true,
    });

    const tokens = await generateTokens(user);
    const userObj = user.toJSON();
    delete userObj.password;

    return { ...tokens, user: userObj };
  },

  async seedDefaultUsers() {
    const defaultUsers = [
      {
        name: 'Super Admin',
        phone: '+998991234567',
        password: 'admin123',
        role: 'super_admin',
        onboardingCompleted: true,
      },
      {
        name: 'Staff Member',
        phone: '+998997654321',
        password: 'staff123',
        role: 'staff',
        onboardingCompleted: true,
      },
      {
        name: 'Regular User',
        phone: '+998991112233',
        password: 'user123',
        role: 'user',
        onboardingCompleted: true,
      },
    ];

    const results = [];
    for (const userData of defaultUsers) {
      const existingUser = await User.findOne({ where: { phone: userData.phone } });
      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, BCRYPT_SALT_ROUNDS);
        const user = await User.create({
          ...userData,
          password: hashedPassword,
        });
        results.push({ name: user.name, phone: user.phone, role: user.role });
      } else {
        results.push({ name: existingUser.name, phone: existingUser.phone, role: existingUser.role, exists: true });
      }
    }
    return results;
  },
};
