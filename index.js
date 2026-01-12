const express = require('express');
const session = require('express-session');
const path = require('path');
const { testConnection } = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const musicRoutes = require('./routes/music');
const externalRoutes = require('./routes/external');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'musik-app-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true in production with HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Routes
app.use('/auth', authRoutes);
app.use('/music', musicRoutes);
app.use('/api/external', externalRoutes);
app.use('/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Session check endpoint
app.get('/api/session', (req, res) => {
    if (req.session.user) {
        res.json({
            loggedIn: true,
            user: {
                id: req.session.user.id,
                username: req.session.user.username,
                apiKey: req.session.user.api_key
            }
        });
    } else {
        res.json({ loggedIn: false });
    }
});

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
async function startServer() {
    // Test database connection
    const dbConnected = await testConnection();

    if (!dbConnected) {
        console.log('⚠️  Starting server without database connection...');
        console.log('   Make sure MySQL is running and database "musik_db" exists.');
    }

    app.listen(PORT, () => {
        console.log(`🎵 Music App running at http://localhost:${PORT}`);
    });
}

startServer();
