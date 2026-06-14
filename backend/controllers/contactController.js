const Contact = require('../models/Contact');
const EmailLog = require('../models/EmailLog');
const { validationResult } = require('express-validator');
const { sendEmail } = require('../utils/emailService');

// Create contact inquiry
exports.createContact = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, subject, message } = req.body;

    const contact = await Contact.create({
      name,
      email: email.toLowerCase(),
      subject,
      message,
      status: 'new',
      priority: 'medium'
    });

    // Send confirmation email to user
    await sendEmail(
      email,
      'We Received Your Message - NayePankh Foundation',
      'contact_response',
      {
        name,
        contactId: contact.id
      }
    );

    // Send notification email to admin
    await sendEmail(
      process.env.ADMIN_EMAIL || 'admin@nayepankh.org',
      `New Contact: ${subject}`,
      'newsletter',
      {
        recipientName: 'Admin',
        content: `New inquiry from ${name} (${email}): ${subject}`
      }
    );

    res.status(201).json({
      success: true,
      message: 'Message received. We will get back to you soon!',
      contact: {
        id: contact.id,
        status: contact.status
      }
    });
  } catch (error) {
    console.error('Contact creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error.message
    });
  }
};

// Get all contacts (admin)
exports.getAllContacts = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, priority } = req.query;

    const where = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;

    const contacts = await Contact.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: contacts.rows,
      pagination: {
        total: contacts.count,
        page: parseInt(page),
        pages: Math.ceil(contacts.count / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contacts',
      error: error.message
    });
  }
};

// Get contact by ID
exports.getContactById = async (req, res) => {
  try {
    const contact = await Contact.findByPk(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    res.status(200).json({
      success: true,
      data: contact
    });
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contact',
      error: error.message
    });
  }
};

// Update contact status and response
exports.updateContact = async (req, res) => {
  try {
    const { status, response, priority, assignedTo } = req.body;
    const contact = await Contact.findByPk(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    if (status) contact.status = status;
    if (priority) contact.priority = priority;
    if (response) {
      contact.response = response;
      contact.respondedDate = new Date();
    }
    if (assignedTo) contact.assignedTo = assignedTo;

    await contact.save();

    // Send response email if response provided
    if (response) {
      await sendEmail(
        contact.email,
        `Response to Your Inquiry - NayePankh Foundation`,
        'newsletter',
        {
          recipientName: contact.name,
          content: response
        }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Contact updated successfully',
      data: contact
    });
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update contact',
      error: error.message
    });
  }
};

// Assign contact to staff
exports.assignContact = async (req, res) => {
  try {
    const { assignedTo } = req.body;
    const contact = await Contact.findByPk(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    contact.assignedTo = assignedTo;
    await contact.save();

    res.status(200).json({
      success: true,
      message: 'Contact assigned successfully',
      data: contact
    });
  } catch (error) {
    console.error('Assign contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign contact',
      error: error.message
    });
  }
};

// Get contacts statistics
exports.getContactStats = async (req, res) => {
  try {
    const totalContacts = await Contact.count();
    const newContacts = await Contact.count({ where: { status: 'new' } });
    const resolvedContacts = await Contact.count({ where: { status: 'resolved' } });

    const contactsByStatus = await Contact.findAll({
      attributes: [
        'status',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    const contactsByPriority = await Contact.findAll({
      attributes: [
        'priority',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['priority'],
      raw: true
    });

    res.status(200).json({
      success: true,
      stats: {
        totalContacts,
        newContacts,
        resolvedContacts,
        contactsByStatus,
        contactsByPriority
      }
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

// Delete contact
exports.deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findByPk(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    await contact.destroy();

    res.status(200).json({
      success: true,
      message: 'Contact deleted successfully'
    });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete contact',
      error: error.message
    });
  }
};
