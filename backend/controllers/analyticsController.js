const Donation = require('../models/Donation');
const Volunteer = require('../models/Volunteer');
const Contact = require('../models/Contact');
const { Op } = require('sequelize');

// Get dashboard overview
exports.getDashboardOverview = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Date range
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    // Get metrics
    const totalDonations = await Donation.count();
    const completedDonations = await Donation.count({
      where: { ...dateFilter, status: 'completed' }
    });
    const totalDonationAmount = await Donation.sum('amount', {
      where: { ...dateFilter, status: 'completed' }
    });

    const totalVolunteers = await Volunteer.count();
    const activeVolunteers = await Volunteer.count({
      where: { status: 'active' }
    });

    const totalContacts = await Contact.count();
    const unResolvedContacts = await Contact.count({
      where: { status: { [Op.in]: ['new', 'in-progress'] } }
    });

    // Recent donations
    const recentDonations = await Donation.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'donorName', 'amount', 'createdAt']
    });

    // Recent volunteers
    const recentVolunteers = await Volunteer.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'fullName', 'areaOfInterest', 'status']
    });

    res.status(200).json({
      success: true,
      dashboard: {
        donations: {
          total: totalDonations,
          completed: completedDonations,
          totalAmount: totalDonationAmount || 0,
          recent: recentDonations
        },
        volunteers: {
          total: totalVolunteers,
          active: activeVolunteers,
          recent: recentVolunteers
        },
        contacts: {
          total: totalContacts,
          unResolved: unResolvedContacts
        }
      }
    });
  } catch (error) {
    console.error('Dashboard overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard',
      error: error.message
    });
  }
};

// Get donation analytics
exports.getDonationAnalytics = async (req, res) => {
  try {
    const { startDate, endDate, period = 'monthly' } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    // Get donation trends
    const trends = await Donation.findAll({
      where: { ...dateFilter, status: 'completed' },
      attributes: [
        [require('sequelize').fn('DATE', require('sequelize').col('createdAt')), 'date'],
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count'],
        [require('sequelize').fn('SUM', require('sequelize').col('amount')), 'totalAmount']
      ],
      group: [require('sequelize').fn('DATE', require('sequelize').col('createdAt'))],
      order: [[require('sequelize').fn('DATE', require('sequelize').col('createdAt')), 'DESC']],
      raw: true
    });

    // Get payment method breakdown
    const paymentMethods = await Donation.findAll({
      where: { ...dateFilter, status: 'completed' },
      attributes: [
        'paymentMethod',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count'],
        [require('sequelize').fn('SUM', require('sequelize').col('amount')), 'totalAmount']
      ],
      group: ['paymentMethod'],
      raw: true
    });

    // Get donation type breakdown
    const donationTypes = await Donation.findAll({
      where: { ...dateFilter },
      attributes: [
        'donationType',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count'],
        [require('sequelize').fn('SUM', require('sequelize').col('amount')), 'totalAmount']
      ],
      group: ['donationType'],
      raw: true
    });

    // Top donors
    const topDonors = await Donation.findAll({
      where: { ...dateFilter, status: 'completed' },
      attributes: [
        'donorName',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'donationCount'],
        [require('sequelize').fn('SUM', require('sequelize').col('amount')), 'totalAmount']
      ],
      group: ['donorName'],
      order: [[require('sequelize').fn('SUM', require('sequelize').col('amount')), 'DESC']],
      limit: 10,
      raw: true
    });

    res.status(200).json({
      success: true,
      analytics: {
        trends,
        paymentMethods,
        donationTypes,
        topDonors
      }
    });
  } catch (error) {
    console.error('Donation analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
};

// Get volunteer analytics
exports.getVolunteerAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    // Volunteers by area
    const byArea = await Volunteer.findAll({
      where: dateFilter,
      attributes: [
        'areaOfInterest',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['areaOfInterest'],
      raw: true
    });

    // Volunteers by status
    const byStatus = await Volunteer.findAll({
      attributes: [
        'status',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    // Total hours contributed
    const totalHours = await Volunteer.sum('hoursContributed', {
      where: { status: 'active' }
    });

    // Top contributors
    const topContributors = await Volunteer.findAll({
      where: { hoursContributed: { [Op.gt]: 0 } },
      attributes: ['fullName', 'hoursContributed', 'areaOfInterest'],
      order: [['hoursContributed', 'DESC']],
      limit: 10,
      raw: true
    });

    res.status(200).json({
      success: true,
      analytics: {
        byArea,
        byStatus,
        totalHours: totalHours || 0,
        topContributors
      }
    });
  } catch (error) {
    console.error('Volunteer analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
};

// Get contact analytics
exports.getContactAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    // Contacts by status
    const byStatus = await Contact.findAll({
      where: dateFilter,
      attributes: [
        'status',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    // Contacts by priority
    const byPriority = await Contact.findAll({
      where: dateFilter,
      attributes: [
        'priority',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['priority'],
      raw: true
    });

    // Average response time
    const avgResponseTime = await Contact.findAll({
      where: {
        ...dateFilter,
        respondedDate: { [Op.not]: null }
      },
      attributes: [
        [
          require('sequelize').sequelize.fn(
            'AVG',
            require('sequelize').sequelize.literal(
              'UNIX_TIMESTAMP(respondedDate) - UNIX_TIMESTAMP(createdAt)'
            )
          ),
          'avgTime'
        ]
      ],
      raw: true
    });

    // Unresolved contacts count
    const unresolvedCount = await Contact.count({
      where: {
        status: { [Op.in]: ['new', 'in-progress'] }
      }
    });

    res.status(200).json({
      success: true,
      analytics: {
        byStatus,
        byPriority,
        avgResponseTime: avgResponseTime[0]?.avgTime || 0,
        unresolvedCount
      }
    });
  } catch (error) {
    console.error('Contact analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
};

// Get combined impact report
exports.getImpactReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const report = {
      period: { startDate, endDate },
      donations: {
        totalAmount: await Donation.sum('amount', { where: { ...dateFilter, status: 'completed' } }) || 0,
        totalDonors: await Donation.count({ where: dateFilter, distinct: true, col: 'donorEmail' }),
        averageDonation: 0
      },
      volunteers: {
        active: await Volunteer.count({ where: { status: 'active' } }),
        totalHours: await Volunteer.sum('hoursContributed', { where: { status: 'active' } }) || 0,
        totalContributions: await Volunteer.count({ where: dateFilter })
      },
      contacts: {
        total: await Contact.count({ where: dateFilter }),
        resolved: await Contact.count({ where: { ...dateFilter, status: 'resolved' } })
      }
    };

    // Calculate average donation
    if (report.donations.totalDonors > 0) {
      report.donations.averageDonation = Math.round(report.donations.totalAmount / report.donations.totalDonors);
    }

    res.status(200).json({
      success: true,
      report
    });
  } catch (error) {
    console.error('Impact report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
      error: error.message
    });
  }
};
