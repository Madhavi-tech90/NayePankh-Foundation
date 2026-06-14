const nodemailer = require('nodemailer');
const EmailLog = require('../models/EmailLog');

// Create transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Email templates
const templates = {
  donation_confirmation: (data) => ({
    subject: 'Thank You for Your Donation - NayePankh Foundation',
    html: `
      <h2>Thank You for Your Support!</h2>
      <p>Dear ${data.donorName},</p>
      <p>We have received your generous donation of ₹${data.amount}.</p>
      <p>Your contribution will make a real difference in the lives of our community.</p>
      <p>Donation ID: ${data.donationId}</p>
      <p>A detailed receipt has been attached to this email.</p>
      <p>With gratitude,<br/>NayePankh Foundation Team</p>
    `
  }),

  donation_status_update: (data) => ({
    subject: 'Donation Status Update - NayePankh Foundation',
    html: `
      <h2>Donation Status Update</h2>
      <p>Dear ${data.donorName},</p>
      <p>Your donation of ₹${data.amount} has been ${data.status}.</p>
      <p>Thank you for your continued support!</p>
      <p>NayePankh Foundation Team</p>
    `
  }),

  volunteer_confirmation: (data) => ({
    subject: 'Volunteer Application Received - NayePankh Foundation',
    html: `
      <h2>Thank You for Applying!</h2>
      <p>Dear ${data.fullName},</p>
      <p>We have received your volunteer application for the ${data.volunteerArea} program.</p>
      <p>Our team will review your application and contact you soon.</p>
      <p>Best regards,<br/>NayePankh Foundation Team</p>
    `
  }),

  volunteer_approved: (data) => ({
    subject: 'Welcome to NayePankh Foundation!',
    html: `
      <h2>Congratulations! You're Approved</h2>
      <p>Dear ${data.fullName},</p>
      <p>Great news! Your volunteer application has been approved.</p>
      <p>You are now part of our ${data.areaOfInterest} program.</p>
      <p>We will send you more details about upcoming activities soon.</p>
      <p>Welcome to the team!<br/>NayePankh Foundation</p>
    `
  }),

  volunteer_rejected: (data) => ({
    subject: 'Application Status - NayePankh Foundation',
    html: `
      <h2>Application Status</h2>
      <p>Dear ${data.fullName},</p>
      <p>${data.reason}</p>
      <p>We appreciate your interest and encourage you to apply again in the future.</p>
      <p>Best regards,<br/>NayePankh Foundation Team</p>
    `
  }),

  contact_response: (data) => ({
    subject: 'We Received Your Message - NayePankh Foundation',
    html: `
      <h2>Thank You for Contacting Us</h2>
      <p>Dear ${data.name},</p>
      <p>We have received your message and will respond as soon as possible.</p>
      <p>Message ID: ${data.contactId}</p>
      <p>Best regards,<br/>NayePankh Foundation Team</p>
    `
  }),

  newsletter: (data) => ({
    subject: 'NayePankh Foundation Newsletter',
    html: `
      <h2>Hello ${data.recipientName},</h2>
      <p>${data.content}</p>
      <p>Thank you for staying connected with us!</p>
      <p>NayePankh Foundation</p>
    `
  })
};

// Send email function
exports.sendEmail = async (recipient, subject, template, data) => {
  try {
    // Get template
    const templateData = templates[template] ? templates[template](data) : {
      subject: subject,
      html: `<p>${subject}</p>`
    };

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: recipient,
      subject: templateData.subject,
      html: templateData.html
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);

    // Log email
    await EmailLog.create({
      recipient,
      subject: templateData.subject,
      template,
      type: template,
      status: 'sent'
    });

    console.log('✅ Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email sending error:', error);

    // Log failed email
    await EmailLog.create({
      recipient,
      subject: subject,
      template,
      type: template,
      status: 'failed',
      errorMessage: error.message
    });

    return { success: false, error: error.message };
  }
};

// Send bulk emails
exports.sendBulkEmails = async (recipients, template, data) => {
  try {
    const results = [];

    for (const recipient of recipients) {
      const result = await exports.sendEmail(recipient, template, template, data);
      results.push(result);
    }

    return results;
  } catch (error) {
    console.error('❌ Bulk email error:', error);
    return { success: false, error: error.message };
  }
};

// Verify email configuration
exports.verifyEmailConfig = async () => {
  try {
    await transporter.verify();
    console.log('✅ Email service verified');
    return true;
  } catch (error) {
    console.error('❌ Email service verification failed:', error);
    return false;
  }
};
