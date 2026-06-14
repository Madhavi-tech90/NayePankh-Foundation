const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Volunteer = sequelize.define('Volunteer', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  fullName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    lowercase: true
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  areaOfInterest: {
    type: DataTypes.ENUM('education', 'healthcare', 'skills', 'community', 'fundraising'),
    allowNull: false
  },
  about: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  availability: {
    type: DataTypes.JSON,
    defaultValue: [], // ['weekdays', 'weekends', 'flexible']
  },
  address: {
    type: DataTypes.STRING,
    allowNull: true
  },
  city: {
    type: DataTypes.STRING,
    allowNull: true
  },
  state: {
    type: DataTypes.STRING,
    allowNull: true
  },
  pincode: {
    type: DataTypes.STRING,
    allowNull: true
  },
  experience: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  skills: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected', 'active', 'inactive'),
    defaultValue: 'pending'
  },
  verificationEmail: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  backgroundCheckStatus: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  hoursContributed: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  lastActivityDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  approvedBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  approvalDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'volunteers',
  timestamps: true
});

module.exports = Volunteer;
