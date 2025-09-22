const { validationResult } = require('express-validator');
const authService = require('../services/authService');

class AuthController {
  async signup(req, res) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { name, email, password } = req.body;
      const result = await authService.signup({ name, email, password });

      res.status(201).json({
        message: 'User created successfully',
        data: result
      });
    } catch (error) {
      console.error('Signup error:', error);
      res.status(400).json({
        message: error.message || 'Signup failed'
      });
    }
  }

  async login(req, res) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { email, password } = req.body;
      const result = await authService.login(email, password);

      res.json({
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(401).json({
        message: error.message || 'Login failed'
      });
    }
  }

  async logout(req, res) {
    try {
      const userId = req.user._id;
      await authService.logout(userId);

      res.json({
        message: 'Logout successful'
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({
        message: 'Logout failed'
      });
    }
  }

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(400).json({
          message: 'Refresh token is required'
        });
      }

      const result = await authService.refreshTokens(refreshToken);

      res.json({
        message: 'Tokens refreshed successfully',
        data: result
      });
    } catch (error) {
      console.error('Refresh token error:', error);
      res.status(401).json({
        message: error.message || 'Token refresh failed'
      });
    }
  }

  async getCurrentUser(req, res) {
    try {
      const userId = req.user._id;
      const user = await authService.getCurrentUser(userId);

      res.json({
        message: 'User retrieved successfully',
        data: { user }
      });
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(404).json({
        message: error.message || 'User not found'
      });
    }
  }
}

module.exports = new AuthController();
