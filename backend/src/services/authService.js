import User from '../models/User.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../config/jwt.js';

// Auth service functions
export const signup = async (userData) => {
    const { name, email, password } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Create new user
    const user = new User({
      name,
      email,
      password
    });

    await user.save();

    // Generate tokens
    const accessToken = generateAccessToken({ userId: user._id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user._id, email: user.email });

    // Save refresh token to database
    user.refreshToken = refreshToken;
    await user.save();

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken
    };
  };

export const login = async (email, password) => {
    // Find user with password field included
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate tokens
    const accessToken = generateAccessToken({ userId: user._id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user._id, email: user.email });

    // Save refresh token to database
    user.refreshToken = refreshToken;
    await user.save();

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken
    };
  };

export const logout = async (userId) => {
    await User.findByIdAndUpdate(userId, { refreshToken: null });
    return { message: 'Logged out successfully' };
  };

export const refreshTokens = async (refreshToken) => {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      
      // Find user with refresh token
      const user = await User.findOne({ 
        _id: decoded.userId, 
        refreshToken 
      }).select('+refreshToken');
      
      if (!user) {
        throw new Error('Invalid refresh token');
      }

      // Generate new tokens
      const newAccessToken = generateAccessToken({ userId: user._id, email: user.email });
      const newRefreshToken = generateRefreshToken({ userId: user._id, email: user.email });

      // Save new refresh token
      user.refreshToken = newRefreshToken;
      await user.save();

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
      };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  };

export const getCurrentUser = async (userId) => {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user.toJSON();
  };
