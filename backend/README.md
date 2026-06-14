# NayePankh Foundation - Backend Server

A comprehensive Node.js/Express backend for the NayePankh Foundation NGO website with full donation management, volunteer tracking, contact management, and analytics.

## Features

- 🔐 **User Authentication** - JWT-based authentication with role-based access control
- 💳 **Donation Management** - Track donations with multiple payment methods (Stripe integration)
- 🤝 **Volunteer Management** - Manage volunteer applications and track contributions
- 📧 **Email Notifications** - Automated emails for donations, volunteers, and inquiries
- 📊 **Analytics Dashboard** - Comprehensive analytics and impact reporting
- 📞 **Contact Management** - Handle and track inquiries from the public
- 🔒 **Security** - Rate limiting, CORS, helmet headers, password hashing

## Tech Stack

- **Framework**: Express.js 4.18.2
- **Database**: MySQL with Sequelize ORM
- **Authentication**: JWT + bcryptjs
- **Payment**: Stripe
- **Email**: Nodemailer
- **Validation**: express-validator
- **Security**: Helmet, express-rate-limit
- **Logging**: Morgan

## Project Structure

```
backend/
├── config/              # Configuration files
│   └── database.js     # Sequelize database configuration
├── models/             # Database models
│   ├── User.js
│   ├── Donation.js
│   ├── Volunteer.js
│   ├── Contact.js
│   └── EmailLog.js
├── controllers/        # Business logic
│   ├── authController.js
│   ├── donationController.js
│   ├── volunteerController.js
│   ├── contactController.js
│   └── analyticsController.js
├── routes/            # API routes
│   ├── authRoutes.js
│   ├── donationRoutes.js
│   ├── volunteerRoutes.js
│   ├── contactRoutes.js
│   └── analyticsRoutes.js
├── middleware/        # Express middleware
│   └── authMiddleware.js
├── utils/            # Utility services
│   ├── emailService.js
│   └── paymentService.js
├── server.js         # Main server file
├── package.json      # Dependencies
├── .env.example      # Environment variables template
└── README.md         # This file
```

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Create `.env` file** from `.env.example`:
```bash
cp .env.example .env
```

3. **Configure environment variables** in `.env`:
```env
DB_HOST=localhost
DB_NAME=nayepankh_db
DB_USER=root
DB_PASSWORD=your_password

JWT_SECRET=your-secret-key
STRIPE_SECRET_KEY=your-stripe-key
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

4. **Create MySQL database:**
```sql
CREATE DATABASE nayepankh_db;
```

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/change-password` - Change password

### Donations
- `POST /api/donations` - Create donation (public)
- `GET /api/donations` - Get all donations (admin/staff)
- `GET /api/donations/:id` - Get donation details (admin/staff)
- `PUT /api/donations/:id/status` - Update donation status (admin)
- `GET /api/donations/stats/overview` - Get donation statistics (admin/staff)
- `DELETE /api/donations/:id` - Delete donation (admin)

### Volunteers
- `POST /api/volunteers` - Create volunteer application (public)
- `GET /api/volunteers` - Get all volunteers (admin/staff)
- `GET /api/volunteers/:id` - Get volunteer details (admin/staff)
- `PUT /api/volunteers/:id/approve` - Approve volunteer (admin/staff)
- `PUT /api/volunteers/:id/reject` - Reject volunteer (admin/staff)
- `PUT /api/volunteers/:id/hours` - Update volunteer hours (admin/staff)
- `GET /api/volunteers/stats/overview` - Get volunteer statistics (admin/staff)
- `DELETE /api/volunteers/:id` - Delete volunteer (admin)

### Contacts
- `POST /api/contacts` - Create contact inquiry (public)
- `GET /api/contacts` - Get all contacts (admin/staff)
- `GET /api/contacts/:id` - Get contact details (admin/staff)
- `PUT /api/contacts/:id` - Update contact (admin/staff)
- `PUT /api/contacts/:id/assign` - Assign contact to staff (admin)
- `GET /api/contacts/stats/overview` - Get contact statistics (admin/staff)
- `DELETE /api/contacts/:id` - Delete contact (admin)

### Analytics
- `GET /api/analytics/dashboard/overview` - Dashboard overview (admin/staff)
- `GET /api/analytics/donations/overview` - Donation analytics (admin/staff)
- `GET /api/analytics/volunteers/overview` - Volunteer analytics (admin/staff)
- `GET /api/analytics/contacts/overview` - Contact analytics (admin/staff)
- `GET /api/analytics/report/impact` - Impact report (admin/staff)

### Health Check
- `GET /api/health` - Server health status

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### User Roles
- `admin` - Full access to all features
- `staff` - Access to most features (view-only for some)
- `moderator` - Limited access for moderation

## Database Models

### User
- Stores admin/staff/moderator accounts
- Password hashing with bcryptjs
- JWT token generation

### Donation
- Track all donations with payment details
- Support multiple payment methods
- Status tracking (pending, completed, failed, refunded)

### Volunteer
- Manage volunteer applications
- Track volunteer hours and contributions
- Areas of interest and skills

### Contact
- Store customer inquiries
- Priority and status management
- Response tracking

### EmailLog
- Log all sent emails
- Track delivery status
- Useful for auditing and retries

## Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Password Hashing**: bcryptjs with salt factor 10
- **CORS**: Restricted to frontend URL
- **Helmet**: Sets security HTTP headers
- **JWT**: Secure token-based authentication
- **Input Validation**: express-validator on all inputs

## Email Templates

Predefined templates for:
- Donation confirmation
- Donation status updates
- Volunteer confirmation
- Volunteer approval/rejection
- Contact inquiry responses
- Newsletter emails

## Payment Integration

Uses Stripe for secure payment processing:
- One-time donations
- Monthly recurring donations
- Annual recurring donations
- Webhook handling for payment status updates

## Error Handling

All endpoints return consistent error responses:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

## Development Notes

- Keep `.env` file secure - never commit to git
- Always validate user input using express-validator
- Use database migrations for schema changes
- Test email sending with actual SMTP credentials
- Monitor rate limiting and adjust if needed
- Review security headers regularly

## Future Enhancements

- [ ] SMS notifications via Twilio
- [ ] Admin dashboard web interface
- [ ] Advanced filtering and search
- [ ] Export reports to PDF/Excel
- [ ] Event management system
- [ ] Donation campaign tracking
- [ ] Volunteer scheduling system
- [ ] Mobile app API

## Support

For issues or questions, contact: support@nayepankh.org

## License

Private - NayePankh Foundation
