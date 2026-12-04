// Backend Server Entry Point
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const dotenv = require('dotenv');
const cron = require('node-cron');
const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');
const rateLimiter = require('./middleware/rateLimiter.middleware');
const errorHandler = require('./middleware/error');
const cookieParser = require('cookie-parser');
const { runHealthCheck } = require('./utils/healthMonitor');
const { initShiftScheduler } = require('./utils/shiftScheduler');

dotenv.config();

connectDB();
connectRedis();

const app = express();

// Security Headers - Customized to allow images and cross-origin resource sharing
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        imgSrc: ["'self'", "data:", "blob:", "https:", "*"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        connectSrc: ["'self'", "https:", "http://localhost:5001", "*"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
  })
);

// Performance Compression
app.use(compression());

// Logging for Beta Testing
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Configure CORS origins with robust matching
const defaultOrigins = [
  'https://digitalbookofindia.com',
  'https://www.digitalbookofindia.com',
  'https://form.digitalbookofindia.com',
  'https://www.form.digitalbookofindia.com',
  'https://partner.digitalbookofindia.com',
  'https://www.partner.digitalbookofindia.com',
  'https://digital-book-of-indiav2-olive.vercel.app',
  'https://digital-book-of-indiav2-gspy.vercel.app',
  'http://localhost:3000',
];

// ALLOWED_ORIGINS adds to the defaults (it no longer replaces them). Entries are trimmed,
// quotes and trailing slashes removed, so "https://x.vercel.app/" still matches the browser's Origin.
const normalizeOrigin = (o) => o.trim().replace(/^['"]|['"]$/g, '').replace(/\/+$/, '');
const allowedOrigins = Array.from(
  new Set([
    ...defaultOrigins,
    ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : []),
  ].map(normalizeOrigin).filter(Boolean))
);

// every Vercel deployment of this project (production, previews) - https://digital-book-of-indiav2-<anything>.vercel.app
const isProjectVercelOrigin = (origin) => /^https:\/\/digital-book-of-indiav2(-[a-z0-9]+)*\.vercel\.app$/i.test(origin);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      const isAllowedDomain =
        origin.endsWith('digitalbookofindia.com') ||
        origin.includes('localhost') ||
        origin.includes('127.0.0.1');

      if (isAllowedDomain) {
        console.log(`[CORS] ✓ Allowed: ${origin}`);
        return callback(null, true);
      } else {
        if (allowedOrigins.includes(origin) || isProjectVercelOrigin(origin)) {
          console.log(`[CORS] ✓ Allowed (from list/env): ${origin}`);
          return callback(null, true);
        }
        console.warn(`[CORS] ✗ Rejected Origin: ${origin}`);
        return callback(new Error('Not allowed by CORS'), false);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
      'Origin',
      'x-admin-email',
      'x-admin-name',
    ],
    exposedHeaders: ['Content-Length', 'X-JSON-Response-Size'],
    maxAge: 86400,
  })
);

app.use(express.json({
  limit: '50mb',
  // the Razorpay webhook signature is computed over the raw body, so keep it
  verify: (req, res, buf) => {
    if (req.originalUrl && req.originalUrl.startsWith('/api/razorpay/webhook')) req.rawBody = buf;
  },
}));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static('uploads'));

// The API host (api.digitalbookofindia.com) must never be crawled/indexed.
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send('User-agent: *\nDisallow: /\n');
});

app.use((req, res, next) => {
  res.set('X-Robots-Tag', 'noindex, nofollow');
  next();
});

// Route imports
const auth = require('./routes/authRoutes');
const mainCategories = require('./routes/mainCategoryRoutes');
const categories = require('./routes/categoryRoutes');
const subcategories = require('./routes/subcategoryRoutes');
const features = require('./routes/featureRoutes');
const solutions = require('./routes/solutionRoutes');
const business = require('./routes/businessRoutes');
const pageDetails = require('./routes/pageDetailRoutes');
const contact = require('./routes/contactRoutes');
const upcomingCategories = require('./routes/upcomingCategoryRoutes');
const testimonials = require('./routes/testimonialRoutes');
const existingCustomers = require('./routes/existingCustomers');
const mainSubcategories = require('./routes/mainSubcategoryRoutes');
const googleCategories = require('./routes/googleCategoryRoutes');
const globalSettings = require('./routes/globalSettingsRoutes');
const funnel = require('./routes/funnelRoutes');
const suggestions = require('./routes/suggestionRoutes');
const wallet = require('./routes/walletRoutes');
const careers = require('./routes/careerRoutes');
const dataReports = require('./routes/dataReportRoutes');
const claims = require('./routes/claimRoutes');
const subscriptions = require('./routes/subscriptionRoutes');
const webhooks = require('./routes/webhookRoutes');
const verification = require('./routes/verificationRoutes');
const digilocker = require('./routes/digilockerRoutes');
const otp = require('./routes/otpRoutes');
const partner = require('./routes/partnerRoutes');
const newsletter = require('./routes/newsletterRoutes');
const offers = require('./routes/offerRoutes');
const eventEnquiries = require('./routes/eventEnquiryRoutes');
const news = require('./routes/newsRoutes');
const shifts = require('./routes/shiftRoutes');
const social = require('./routes/socialRoutes');
const socialAdmin = require('./routes/socialAdminRoutes');
const botRoutes = require('./routes/botRoutes');
const botAdminRoutes = require('./routes/botAdminRoutes');
const { startLiveListingWorker } = require('./utils/liveListingWorker');

// Re-route into other resource routers
mainCategories.use('/:mainCategoryId/main-subcategories', mainSubcategories);
categories.use('/:categoryId/subcategories', subcategories);
categories.use('/:categoryId/features', features);
categories.use('/:categoryId/solutions', solutions);

// Mount routers
app.use('/api/auth', auth);
app.use('/api/main-categories', mainCategories);
app.use('/api/categories', categories);
app.use('/api/main-subcategories', mainSubcategories);
app.use('/api/subcategories', subcategories);
app.use('/api/features', features);
app.use('/api/solutions', solutions);
app.use('/api/business', business);
app.use('/api/page-details', pageDetails);
app.use('/api/contact', contact);
app.use('/api/upcoming-categories', upcomingCategories);
app.use('/api/testimonials', testimonials);
app.use('/api/existing-customers', existingCustomers);
app.use('/api/google-categories', googleCategories);
app.use('/api/global-settings', globalSettings);
app.use('/api/funnel', funnel);
app.use('/api/suggestions', suggestions);
app.use('/api/wallet', wallet);
app.use('/api/careers', careers);
app.use('/api/data-reports', dataReports);
app.use('/api/claims', claims);
app.use('/api/subscription', subscriptions);
app.use('/api/razorpay/webhook', webhooks);
app.use('/api/notifications', rateLimiter(30, 60), require('./routes/notificationRoutes'));
app.use('/api/verification', rateLimiter(300, 60), verification);
app.use('/api/digilocker', digilocker);
app.use('/api/otp', rateLimiter(300, 60), otp);
app.use('/api/partner', rateLimiter(30, 60), partner);
app.use('/api/newsletter', newsletter);
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/offers', offers);
app.use('/api/business-suites', require('./routes/businessSuitesRoutes'));
app.use('/api/event-enquiries', eventEnquiries);
app.use('/api/franchise-enquiries', rateLimiter(30, 60), require('./routes/franchiseEnquiryRoutes'));
app.use('/api/security-enquiries', rateLimiter(30, 60), require('./routes/securityEnquiryRoutes'));
app.use('/api/creator-enquiries', rateLimiter(30, 60), require('./routes/creatorEnquiryRoutes'));
app.use('/api/product-pricing', rateLimiter(120, 60), require('./routes/productPricingRoutes'));
app.use('/api/v1/infra', require('./routes/infraRoutes'));
app.use('/api/news', news);
app.use('/api/shifts', shifts);
app.use('/api/social', social);
app.use('/api/admin/social', socialAdmin);
app.use('/api/chat', require('./routes/chatRoutes'));

// DBI AI Grok Bot Endpoints
app.use('/api/bot', botRoutes);
app.use('/api/bot/admin', botAdminRoutes);

// Discovery & AI Visual / Voice Search Endpoints
app.use('/api/discovery', rateLimiter(120, 60), require('./routes/discoveryRoutes'));
app.use('/api/v1/discovery', rateLimiter(120, 60), require('./routes/discoveryRoutes'));
app.use('/api/voice', rateLimiter(120, 60), require('./routes/voiceRoutes'));
app.use('/api/logistics', require('./routes/logisticsRoutes'));

// Global Error Handler (MUST be after all routes)
app.use(errorHandler);

app.get('/api/my-ip', async (req, res) => {
  try {
    const axios = require('axios');
    const response = await axios.get('https://api.ipify.org?format=json');
    res.json({ ip: response.data.ip });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch IP' });
  }
});

app.get('/', (req, res) => {
  res.json({ service: 'Digital Book of India API', status: 'operational' });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  startLiveListingWorker();
  initShiftScheduler();

  // Automated Health Monitor (IST = UTC+5:30)
  const healthSchedules = [
    { label: '9:00 AM IST', cron: '30 3 * * *' },
    { label: '2:00 PM IST', cron: '30 8 * * *' },
    { label: '7:00 PM IST', cron: '30 13 * * *' },
    { label: '12:00 AM IST', cron: '30 18 * * *' },
  ];

  healthSchedules.forEach(({ label, cron: cronExpr }) => {
    cron.schedule(
      cronExpr,
      async () => {
        console.log(`[HEALTH MONITOR] Triggered at ${label}`);
        try {
          await runHealthCheck();
        } catch (e) {
          console.error('[HEALTH MONITOR] Uncaught error:', e.message);
        }
      },
      { timezone: 'UTC' }
    );
    console.log(`[HEALTH MONITOR] Scheduled for ${label}`);
  });

  // 5-Minute Uptime Monitor
  const { monitorUptime } = require('./utils/uptimeMonitor');
  cron.schedule('*/5 * * * *', async () => {
    try {
      await monitorUptime();
    } catch (e) {
      console.error('[UPTIME] Uncaught error:', e.message);
    }
  });
});