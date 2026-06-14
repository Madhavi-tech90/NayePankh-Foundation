const Donation = require('../models/Donation');
const EmailLog = require('../models/EmailLog');
const { validationResult } = require('express-validator');
const { sendEmail } = require('../utils/emailService');

// Create Donation
exports.createDonation = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      donorName,
      donorEmail,
      donorPhone,
      amount,
      paymentMethod,
      message,
      donationType,
      newsletter,
      dedicatedTo
    } = req.body;

    const donation = await Donation.create({
      donorName,
      donorEmail,
      donorPhone,
      amount: parseFloat(amount),
      paymentMethod,
      message,
      donationType: donationType || 'one-time',
      newsletter: newsletter || false,
      dedicatedTo,
      status: 'pending'
    });

    // Send confirmation email
    await sendEmail(
      donorEmail,
      'Donation Received - NayePankh Foundation',
      'donation_confirmation',
      {
        donorName,
        amount,
        donationId: donation.id
      }
    );

    // Log email
    await EmailLog.create({
      recipient: donorEmail,
      subject: 'Donation Received - NayePankh Foundation',
      type: 'donation_receipt',
      status: 'sent',
      relatedId: donation.id,
      relatedType: 'donation'
    });

    res.status(201).json({
      success: true,
      message: 'Donation received successfully',
      donation: {
        id: donation.id,
        amount: donation.amount,
        status: donation.status
      }
    });
  } catch (error) {
    console.error('Donation creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Donation creation failed',
      error: error.message
    });
  }
};

// Get all donations (admin)
exports.getAllDonations = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, startDate, endDate } = req.query;

    const where = {};
    if (status) where.status = status;
    if (startDate && endDate) {
      where.createdAt = {
        [require('sequelize').Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const donations = await Donation.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: donations.rows,
      pagination: {
        total: donations.count,
        page: parseInt(page),
        pages: Math.ceil(donations.count / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch donations',
      error: error.message
    });
  }
};

// Get donation by ID
exports.getDonationById = async (req, res) => {
  try {
    const donation = await Donation.findByPk(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    res.status(200).json({
      success: true,
      data: donation
    });
  } catch (error) {
    console.error('Get donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch donation',
      error: error.message
    });
  }
};

// Update donation status
exports.updateDonationStatus = async (req, res) => {
  try {
    const { status, transactionId } = req.body;

    const donation = await Donation.findByPk(req.params.id);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    donation.status = status;
    if (transactionId) donation.transactionId = transactionId;
    await donation.save();

    // Send status update email
    const statusMessage = {
      completed: 'confirmed and processed',
      failed: 'could not be processed',
      refunded: 'has been refunded'
    };

    await sendEmail(
      donation.donorEmail,
      `Donation Status Update - NayePankh Foundation`,
      'donation_status_update',
      {
        donorName: donation.donorName,
        status: statusMessage[status] || status,
        amount: donation.amount
      }
    );

    res.status(200).json({
      success: true,
      message: 'Donation status updated',
      data: donation
    });
  } catch (error) {
    console.error('Update donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update donation',
      error: error.message
    });
  }
};

// Get donation statistics
exports.getDonationStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const where = { status: 'completed' };
    if (startDate && endDate) {
      where.createdAt = {
        [require('sequelize').Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const stats = await Donation.findAll({
      where,
      attributes: [
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'totalDonations'],
        [require('sequelize').fn('SUM', require('sequelize').col('amount')), 'totalAmount'],
        [require('sequelize').fn('AVG', require('sequelize').col('amount')), 'averageAmount'],
      ],
      raw: true
    });

    res.status(200).json({
      success: true,
      stats: stats[0]
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
};

// Delete donation
exports.deleteDonation = async (req, res) => {
  try {
    const donation = await Donation.findByPk(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    await donation.destroy();

    res.status(200).json({
      success: true,
      message: 'Donation deleted successfully'
    });
  } catch (error) {
    console.error('Delete donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete donation',
      error: error.message
    });
  }
};
