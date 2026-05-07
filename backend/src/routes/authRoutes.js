import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { validate, schemas } from '../middlewares/validation.js';
import { authenticate, generateTokens } from '../middlewares/auth.js';
import { auditLog } from '../middlewares/auditLogger.js';

const router = Router();

// Google OAuth endpoint
router.get('/google', (req, res) => {
  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
    `client_id=${process.env.GOOGLE_CLIENT_ID}&` +
    `redirect_uri=${encodeURIComponent(`${process.env.FRONTEND_URL || 'http://localhost:5174'}/auth/google/callback`)}&` +
    `response_type=code&` +
    `scope=openid%20profile%20email`;
  
  res.json({
    success: true,
    data: { authUrl: googleAuthUrl }
  });
});

// Google OAuth callback
router.post('/google/callback', async (req, res) => {
  try {
    const { code } = req.body;
    
    // Exchange code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${process.env.FRONTEND_URL || 'http://localhost:5174'}/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenResponse.json();
    
    // Get user profile
    const profileResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
    });

    const profile = await profileResponse.json();
    
    // Find or create user
    const { User } = await import('../models/index.js');
    const [user] = await User.findOrCreate({
      where: { email: profile.email },
      defaults: {
        name: profile.name,
        email: profile.email,
        googleId: profile.id,
        avatar: profile.picture,
        loginMethod: 'google',
        emailVerified: true,
        isActive: true,
        onboardingCompleted: false
      }
    });

    // Generate tokens
    const { accessToken, refreshToken: userRefreshToken } = await generateTokens(user[0]);
    
    // Set refresh token cookie
    res.cookie('refreshToken', userRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    await auditLog('GOOGLE_LOGIN', 'User', {
      userId: user[0].id,
      email: profile.email
    });

    res.json({
      success: true,
      message: 'Google login successful',
      data: {
        accessToken,
        user: {
          id: user[0].id,
          name: user[0].name,
          email: user[0].email,
          role: user[0].role,
          avatar: user[0].avatar,
          onboardingCompleted: user[0].onboardingCompleted
        }
      }
    });
  } catch (error) {
    console.error('Google OAuth error:', error);
    res.status(500).json({
      success: false,
      message: 'Google login failed',
      errorId: 'GOOGLE_OAUTH_ERROR'
    });
  }
});

router.post('/register', validate(schemas.register), auditLog('USER_REGISTER', 'User'), authController.register);
router.post('/login', validate(schemas.login), auditLog('USER_LOGIN', 'User'), authController.login);
router.post('/refresh-token', auditLog('TOKEN_REFRESH', 'RefreshToken'), authController.refreshToken);
router.post('/logout', authController.logoutUser);
router.post('/onboarding', authenticate, validate(schemas.completeOnboarding), auditLog('ONBOARDING_COMPLETE', 'User'), authController.completeOnboarding);
router.post('/seed', authController.seed);

export default router;
