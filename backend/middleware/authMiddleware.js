const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT Token
exports.verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your-secret-key'
    );

    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      error: error.message
    });
  }
};

// Check if user is admin
exports.isAdmin = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user || user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      message: 'Unauthorized',
      error: error.message
    });
  }
};

// Check if user is staff or admin
exports.isStaffOrAdmin = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user || (user.role !== 'staff' && user.role !== 'admin')) {
      return res.status(403).json({
        success: false,
        message: 'Staff access required'
      });
    }

    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      message: 'Unauthorized',
      error: error.message
    });
  }
};

// Check if user is active
exports.checkActive = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user || !user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'User account is not active'
      });
    }

    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      message: 'Unauthorized',
      error: error.message
    });
  }
};
