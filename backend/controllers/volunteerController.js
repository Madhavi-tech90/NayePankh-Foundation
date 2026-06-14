const Volunteer = require('../models/Volunteer');
const EmailLog = require('../models/EmailLog');
const { validationResult } = require('express-validator');
const { sendEmail } = require('../utils/emailService');

// Create Volunteer Application
exports.createVolunteer = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      fullName,
      email,
      phone,
      areaOfInterest,
      about,
      availability,
      address,
      city,
      state,
      pincode,
      experience,
      skills
    } = req.body;

    const volunteer = await Volunteer.create({
      fullName,
      email: email.toLowerCase(),
      phone,
      areaOfInterest,
      about,
      availability: JSON.stringify(availability),
      address,
      city,
      state,
      pincode,
      experience,
      skills: JSON.stringify(skills || []),
      status: 'pending'
    });

    // Send confirmation email
    await sendEmail(
      email,
      'Volunteer Application Received - NayePankh Foundation',
      'volunteer_confirmation',
      {
        fullName,
        volunteerArea: areaOfInterest
      }
    );

    // Log email
    await EmailLog.create({
      recipient: email,
      subject: 'Volunteer Application Received - NayePankh Foundation',
      type: 'volunteer_confirmation',
      status: 'sent',
      relatedId: volunteer.id,
      relatedType: 'volunteer'
    });

    res.status(201).json({
      success: true,
      message: 'Volunteer application submitted successfully',
      volunteer: {
        id: volunteer.id,
        status: volunteer.status
      }
    });
  } catch (error) {
    console.error('Volunteer creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Application submission failed',
      error: error.message
    });
  }
};

// Get all volunteer applications (admin)
exports.getAllVolunteers = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, areaOfInterest } = req.query;

    const where = {};
    if (status) where.status = status;
    if (areaOfInterest) where.areaOfInterest = areaOfInterest;

    const volunteers = await Volunteer.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['password'] }
    });

    res.status(200).json({
      success: true,
      data: volunteers.rows,
      pagination: {
        total: volunteers.count,
        page: parseInt(page),
        pages: Math.ceil(volunteers.count / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get volunteers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch volunteers',
      error: error.message
    });
  }
};

// Get volunteer by ID
exports.getVolunteerById = async (req, res) => {
  try {
    const volunteer = await Volunteer.findByPk(req.params.id);

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    res.status(200).json({
      success: true,
      data: volunteer
    });
  } catch (error) {
    console.error('Get volunteer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch volunteer',
      error: error.message
    });
  }
};

// Approve volunteer
exports.approveVolunteer = async (req, res) => {
  try {
    const volunteer = await Volunteer.findByPk(req.params.id);

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    volunteer.status = 'approved';
    volunteer.approvedBy = req.user.id;
    volunteer.approvalDate = new Date();
    await volunteer.save();

    // Send approval email
    await sendEmail(
      volunteer.email,
      'Welcome to NayePankh Foundation!',
      'volunteer_approved',
      {
        fullName: volunteer.fullName,
        areaOfInterest: volunteer.areaOfInterest
      }
    );

    res.status(200).json({
      success: true,
      message: 'Volunteer approved successfully',
      data: volunteer
    });
  } catch (error) {
    console.error('Approve volunteer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve volunteer',
      error: error.message
    });
  }
};

// Reject volunteer
exports.rejectVolunteer = async (req, res) => {
  try {
    const { reason } = req.body;
    const volunteer = await Volunteer.findByPk(req.params.id);

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    volunteer.status = 'rejected';
    await volunteer.save();

    // Send rejection email
    await sendEmail(
      volunteer.email,
      'Application Status - NayePankh Foundation',
      'volunteer_rejected',
      {
        fullName: volunteer.fullName,
        reason: reason || 'Your application could not be approved at this time.'
      }
    );

    res.status(200).json({
      success: true,
      message: 'Volunteer rejected',
      data: volunteer
    });
  } catch (error) {
    console.error('Reject volunteer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject volunteer',
      error: error.message
    });
  }
};

// Update volunteer hours
exports.updateVolunteerHours = async (req, res) => {
  try {
    const { hours } = req.body;
    const volunteer = await Volunteer.findByPk(req.params.id);

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    volunteer.hoursContributed = (volunteer.hoursContributed || 0) + parseInt(hours);
    volunteer.lastActivityDate = new Date();
    await volunteer.save();

    res.status(200).json({
      success: true,
      message: 'Volunteer hours updated',
      data: volunteer
    });
  } catch (error) {
    console.error('Update hours error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update hours',
      error: error.message
    });
  }
};

// Get volunteer statistics
exports.getVolunteerStats = async (req, res) => {
  try {
    const totalVolunteers = await Volunteer.count();
    const activeVolunteers = await Volunteer.count({ where: { status: 'active' } });
    const totalHours = await Volunteer.sum('hoursContributed');

    const volunteersPerArea = await Volunteer.findAll({
      attributes: [
        'areaOfInterest',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['areaOfInterest'],
      raw: true
    });

    res.status(200).json({
      success: true,
      stats: {
        totalVolunteers,
        activeVolunteers,
        totalHours: totalHours || 0,
        volunteersPerArea
      }
    });
  } catch (error) {
    console.error('Get volunteer stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
};

// Delete volunteer
exports.deleteVolunteer = async (req, res) => {
  try {
    const volunteer = await Volunteer.findByPk(req.params.id);

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    await volunteer.destroy();

    res.status(200).json({
      success: true,
      message: 'Volunteer deleted successfully'
    });
  } catch (error) {
    console.error('Delete volunteer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete volunteer',
      error: error.message
    });
  }
};
