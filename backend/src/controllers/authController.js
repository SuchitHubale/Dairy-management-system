const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const { sendTokenResponse } = require('../utils/jwtUtils');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const normalizeEmail = (email) => email?.trim().toLowerCase();

const register = async (req, res, next) => {
  try {
    const { name, password, role, phone } = req.body;
    const email = normalizeEmail(req.body.email);

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ErrorResponse('Email already registered', 400));
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      phone,
    });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { password, role } = req.body;
    const email = normalizeEmail(req.body.email);

    // Find user and include password field
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return next(
        new ErrorResponse(
          'Invalid credentials. If using demo accounts, run: npm run seed (in backend folder)',
          401
        )
      );
    }

    if (!user.isActive) {
      return next(new ErrorResponse('Account has been deactivated', 401));
    }

    // Role must match the account (prevents logging in with wrong role portal)
    if (role && user.role !== role) {
      return next(
        new ErrorResponse('Invalid credentials for the selected role', 401)
      );
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get current logged-in user profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = {};
    const allowedFields = ['name', 'phone', 'avatar'];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        fieldsToUpdate[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Logout user / clear cookie
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = async (req, res, next) => {
  try {
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 5 * 1000), // 5 seconds
      httpOnly: true,
    });

    res.status(200).json({
      success: true,
      data: {},
      message: 'Logged out successfully',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getProfile, updateProfile, logout };
