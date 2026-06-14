# NayePankh Foundation - Website

A modern, fully-responsive, feature-rich website for NayePankh Foundation built with HTML5, Tailwind CSS, and vanilla JavaScript.

## Features

### 🎨 Design & UX
- **Responsive Design**: Fully responsive and mobile-optimized layout
- **Dark Mode**: Complete dark mode support with persistent user preference
- **Beautiful Animations**: Smooth fade-ins, slide-ins, and scale animations
- **Modern UI**: Clean, professional design using Tailwind CSS
- **Accessibility**: WCAG compliant with focus indicators and semantic HTML

### 📱 Responsive Features
- Mobile-first approach
- Hamburger menu for mobile navigation
- Touch-friendly buttons and forms
- Optimized images and media queries

### ✨ Interactive Elements
- **Mobile Navigation**: Smooth hamburger menu with smooth transitions
- **Dark Mode Toggle**: One-click dark/light theme switching
- **Smooth Scrolling**: Anchor links with smooth scroll behavior
- **Form Handling**: Fully functional donation, volunteer, and contact forms
- **Testimonial Carousel**: Auto-rotating testimonials with manual controls
- **FAQ Accordion**: Expandable FAQ section with smooth animations
- **Impact Counter**: Animated number counters for statistics

### 🔧 Functionality

#### Forms
1. **Donation Form**: Multi-step donation with preset amounts
2. **Volunteer Form**: Volunteer application with area preferences
3. **Contact Form**: General inquiry form

#### Navigation
- Sticky header with navigation menu
- Smooth scroll anchors
- Mobile hamburger menu
- Dark mode toggle button
- Scroll-to-top button

#### Sections
1. **Hero Section**: Eye-catching banner with call-to-action buttons
2. **About Section**: Foundation overview with statistics
3. **Services Section**: 6 key service areas with icons
4. **Impact Section**: Animated counters showing foundation's reach
5. **Testimonials Section**: Auto-rotating success stories
6. **Team Section**: Team member profiles
7. **Donation Section**: Multiple donation options
8. **Volunteer Section**: Volunteer recruitment form
9. **FAQ Section**: Frequently asked questions with accordion
10. **Contact Section**: Contact information and inquiry form
11. **Footer**: Comprehensive footer with links and social media

### 🌙 Dark Mode
- Automatic detection of system preference
- Manual toggle with persistent storage
- Smooth color transitions
- Optimized contrast for readability
- All sections styled for dark mode

### 📊 Animations
- Fade-in animations on scroll
- Scale and slide animations
- Hover effects on cards and buttons
- Testimonial carousel transitions
- FAQ accordion animations
- Pulse effects on interactive elements
- Staggered animations for lists

### ♿ Accessibility
- Semantic HTML structure
- ARIA labels and descriptions
- Keyboard navigation support
- Focus indicators
- High contrast mode support
- Reduced motion preferences respected
- Alt text ready for images

## File Structure

```
NayePankh Foundation/
├── index.html              # Main HTML file
├── src/
│   └── styles.css          # Custom CSS styles
├── js/
│   └── main.js             # JavaScript functionality
├── assets/                 # (For images and other assets)
└── README.md               # This file
```

## Technologies Used

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Tailwind CSS utility framework with custom styles
- **JavaScript**: Vanilla JS (no frameworks)
- **Tailwind CSS CDN**: For responsive utility-first styling

### Features Implemented
- Dark Mode with localStorage persistence
- Intersection Observer API for scroll animations
- LocalStorage for user preferences
- Fetch API ready for form submissions
- Modern ES6+ JavaScript

## Installation & Setup

### Quick Start
1. Open `index.html` directly in a web browser
2. No build process required
3. No external dependencies needed (all via CDN)

### File Serving
For best results, serve through a local server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (with http-server)
npx http-server

# Using Live Server (VS Code extension)
# Just click "Go Live" button
```

Then visit: `http://localhost:8000`

## Customization

### Colors
Edit the Tailwind colors in `index.html` or extend in `src/styles.css`:
- Primary Blue: `#3b82f6`
- Secondary Teal: `#14b8a6`
- Success Green: `#10b981`
- Warning Orange: `#ff9500`

### Content
Update foundation-specific information in `index.html`:
- Foundation name and logo
- Contact information
- Team members
- Services offered
- Statistics and impact numbers

### Animations
Customize animation speeds in `src/styles.css`:
```css
.fade-in-up {
    animation: fadeInUp 0.6s ease-out forwards; /* Change timing */
}
```

## Browser Support

- Chrome/Edge: ✅ Latest
- Firefox: ✅ Latest
- Safari: ✅ Latest
- Mobile browsers: ✅ iOS Safari, Chrome Mobile

## Performance

- **Optimized**: Minimal CSS, efficient JS
- **Fast Loading**: CDN-based Tailwind CSS
- **Lightweight**: No jQuery or heavy frameworks
- **Responsive**: Mobile-first approach
- **Accessible**: WCAG 2.1 Level AA compliant

## JavaScript Features

### Core Functions
- `initializeDarkMode()`: Set up dark mode preferences
- `enableDarkMode()` / `disableDarkMode()`: Toggle theme
- `scrollToElement()`: Smooth scroll to section
- `showNotification()`: Display toast notifications
- `animateCounter()`: Animated number counters
- `setDonationAmount()`: Donation amount selector

### Event Listeners
- Mobile menu toggle
- Dark mode toggle
- Form submissions
- Testimonial carousel
- FAQ accordion
- Scroll-to-top button

### Intersection Observer
- Lazy animation triggers
- Counter animations on scroll
- Performance-optimized animations

## Forms Integration

Currently, forms show success messages. To integrate with backend:

1. **Donation Form** (`#donationForm`)
   - Collect donor information
   - Process payments (integrate with Razorpay, Stripe, etc.)

2. **Volunteer Form** (`#volunteerForm`)
   - Store volunteer applications
   - Send confirmation emails

3. **Contact Form** (`#contactForm`)
   - Send inquiry emails
   - Store in database

Update the form handlers in `js/main.js` to integrate with your backend.

## SEO Optimization

- Semantic HTML structure
- Meta tags ready
- Mobile-responsive
- Fast loading times
- Accessible content structure

## Future Enhancements

- [ ] Backend integration for form submissions
- [ ] Blog section
- [ ] Event calendar
- [ ] Donation payment gateway
- [ ] Multi-language support
- [ ] Analytics integration
- [ ] Email newsletters
- [ ] Photo gallery
- [ ] Video testimonials
- [ ] Progress tracking dashboard

## License

This website is created for NayePankh Foundation and can be freely modified for organizational use.

## Support & Contact

For questions or customization needs, modify the contact section in `index.html` with your actual contact information.

---

**Created**: June 2024
**Last Updated**: June 2024
**Version**: 1.0
