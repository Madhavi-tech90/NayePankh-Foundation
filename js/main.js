// NayePankh Foundation - JavaScript Functionality

// ============================================
// Dark Mode Toggle
// ============================================
const darkModeToggle = document.getElementById('darkModeToggle');
const htmlElement = document.documentElement;

// Check for saved dark mode preference or system preference
function initializeDarkMode() {
    const savedMode = localStorage.getItem('darkMode');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedMode) {
        if (savedMode === 'true') {
            enableDarkMode();
        }
    } else if (prefersDark) {
        enableDarkMode();
    }
}

function enableDarkMode() {
    htmlElement.classList.add('dark');
    localStorage.setItem('darkMode', 'true');
    updateDarkModeIcon();
}

function disableDarkMode() {
    htmlElement.classList.remove('dark');
    localStorage.setItem('darkMode', 'false');
    updateDarkModeIcon();
}

function updateDarkModeIcon() {
    if (darkModeToggle) {
        const isDark = htmlElement.classList.contains('dark');
        const icon = darkModeToggle.querySelector('svg');
        if (icon) {
            icon.style.transform = isDark ? 'rotate(180deg)' : 'rotate(0deg)';
        }
    }
}

// Dark mode toggle event
if (darkModeToggle) {
    darkModeToggle.addEventListener('click', () => {
        if (htmlElement.classList.contains('dark')) {
            disableDarkMode();
        } else {
            enableDarkMode();
        }
    });
}

// ============================================
// Mobile Menu Toggle
// ============================================
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const navLinks = mobileMenu?.querySelectorAll('a');

if (menuBtn) {
    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });
}

// Close mobile menu when a link is clicked
if (navLinks) {
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
        });
    });
}

// Close mobile menu when window is resized
window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) {
        mobileMenu?.classList.add('hidden');
    }
});

// ============================================
// Smooth Scrolling & Navigation
// ============================================
function scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        mobileMenu?.classList.add('hidden');
    }
}

// ============================================
// Donation Form Handling
// ============================================
const donationForm = document.getElementById('donationForm');
const customAmount = document.getElementById('customAmount');
const donationButtons = document.querySelectorAll('.donation-btn');

donationButtons.forEach(button => {
    button.addEventListener('click', function(e) {
        e.preventDefault();
        donationButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
    });
});

if (donationForm) {
    donationForm.addEventListener('submit', handleDonationSubmit);
}

function setDonationAmount(amount) {
    customAmount.value = amount;
    donationButtons.forEach(btn => btn.classList.remove('active'));
    event.target.closest('.donation-btn').classList.add('active');
}

function handleDonationSubmit(e) {
    e.preventDefault();
    const formData = new FormData(donationForm);
    
    // Simulate donation processing
    const submitBtn = donationForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Processing...';
    
    setTimeout(() => {
        showNotification('Thank you for your generous donation! We\'ll send you a receipt shortly.', 'success');
        donationForm.reset();
        donationButtons.forEach(btn => btn.classList.remove('active'));
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }, 2000);
}

// ============================================
// Volunteer Form Handling
// ============================================
const volunteerForm = document.getElementById('volunteerForm');

if (volunteerForm) {
    volunteerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> Submitting...';
        
        setTimeout(() => {
            showNotification('Thank you for your interest! We\'ll contact you soon.', 'success');
            this.reset();
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }, 2000);
    });
}

// ============================================
// Contact Form Handling
// ============================================
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> Sending...';
        
        setTimeout(() => {
            showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
            this.reset();
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }, 2000);
    });
}

// ============================================
// Notification System
// ============================================
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg text-white z-50 max-w-sm animate-slideInDown ${
        type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutUp 0.3s ease-out forwards';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// ============================================
// Intersection Observer for Animations
// ============================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-fadeInUp');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all elements with animation classes
document.querySelectorAll('[data-animate]').forEach(el => {
    observer.observe(el);
});

// ============================================
// Counter Animation
// ============================================
function animateCounter(element, target, duration = 2000) {
    let current = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target + '+';
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current) + '+';
        }
    }, 16);
}

// Trigger counter animations when section comes into view
const statsSection = document.querySelector('[data-stats]');
if (statsSection) {
    const statsObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counters = entry.target.querySelectorAll('[data-counter]');
                counters.forEach(counter => {
                    const target = parseInt(counter.getAttribute('data-counter'));
                    animateCounter(counter, target);
                });
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statsObserver.observe(statsSection);
}

// ============================================
// Testimonial Carousel
// ============================================
let currentTestimonial = 0;
const testimonials = document.querySelectorAll('[data-testimonial]');
const testimonialDots = document.querySelectorAll('[data-testimonial-dot]');

function showTestimonial(index) {
    testimonials.forEach((testimonial, i) => {
        testimonial.classList.toggle('hidden', i !== index);
        if (testimonialDots[i]) {
            testimonialDots[i].classList.toggle('bg-blue-500', i === index);
            testimonialDots[i].classList.toggle('bg-gray-300', i !== index);
        }
    });
}

document.querySelectorAll('[data-testimonial-prev]').forEach(btn => {
    btn.addEventListener('click', () => {
        currentTestimonial = (currentTestimonial - 1 + testimonials.length) % testimonials.length;
        showTestimonial(currentTestimonial);
    });
});

document.querySelectorAll('[data-testimonial-next]').forEach(btn => {
    btn.addEventListener('click', () => {
        currentTestimonial = (currentTestimonial + 1) % testimonials.length;
        showTestimonial(currentTestimonial);
    });
});

testimonialDots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        currentTestimonial = index;
        showTestimonial(currentTestimonial);
    });
});

// Auto-rotate testimonials every 5 seconds
if (testimonials.length > 0) {
    setInterval(() => {
        currentTestimonial = (currentTestimonial + 1) % testimonials.length;
        showTestimonial(currentTestimonial);
    }, 5000);
}

// ============================================
// FAQ Toggle
// ============================================
document.querySelectorAll('[data-faq-toggle]').forEach(button => {
    button.addEventListener('click', () => {
        const faqItem = button.closest('[data-faq-item]');
        const answer = faqItem.querySelector('[data-faq-answer]');
        
        faqItem.classList.toggle('active');
        answer.style.maxHeight = faqItem.classList.contains('active') 
            ? answer.scrollHeight + 'px' 
            : '0';
    });
});

// ============================================
// Smooth Scroll Offset for Fixed Header
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href !== '#home') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
            }
        }
    });
});

// ============================================
// Lazy Loading Images
// ============================================
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ============================================
// Initialize Dark Mode on Page Load
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeDarkMode();
    showTestimonial(0);
});

// ============================================
// Scroll to Top Button
// ============================================
const scrollToTopBtn = document.getElementById('scrollToTopBtn');

if (scrollToTopBtn) {
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            scrollToTopBtn.classList.remove('hidden');
        } else {
            scrollToTopBtn.classList.add('hidden');
        }
    });
    
    scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ============================================
// Add animation keyframes dynamically
// ============================================
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInDown {
        from {
            opacity: 0;
            transform: translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes slideOutUp {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-20px);
        }
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes slideInLeft {
        from {
            opacity: 0;
            transform: translateX(-20px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes pulse {
        0%, 100% {
            opacity: 1;
        }
        50% {
            opacity: 0.5;
        }
    }
    
    .animate-fadeInUp {
        animation: fadeInUp 0.6s ease-out forwards;
    }
    
    .animate-slideInDown {
        animation: slideInDown 0.3s ease-out;
    }
    
    .animate-pulse {
        animation: pulse 2s ease-in-out infinite;
    }
`;
document.head.appendChild(style);

console.log('NayePankh Foundation - Website Initialized Successfully');
