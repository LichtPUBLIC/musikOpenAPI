# 🎵 MusikApp - Music Streaming Application

A modern web-based music streaming application with a beautiful StarryNight theme and liquid glass UI effects.

## ✨ Features

- 🔐 User authentication (Login & Register)
- 🎵 Music search and discovery
- ❤️ Favorites management
- 📝 Playlist creation and management
- ⚙️ User settings
- 👨‍💼 Admin panel
- 🌟 Premium StarryNight theme with animated backgrounds
- 💎 Liquid glass UI effects and glassmorphism

## 🚀 Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: Sequelize ORM
- **Frontend**: HTML, CSS, JavaScript
- **UI Theme**: StarryNight with liquid glass effects
- **Authentication**: Session-based auth

## 📦 Installation

1. Clone the repository
```bash
git clone https://github.com/LichtPUBLIC/musikOpenAPI.git
cd musikOpenAPI
```

2. Install dependencies
```bash
npm install
```

3. Configure environment variables
```bash
# Create .env file and configure your database settings
```

4. Run migrations
```bash
npx sequelize-cli db:migrate
```

5. Seed the database (optional)
```bash
npx sequelize-cli db:seed:all
```

6. Start the application
```bash
npm start
```

The application will be available at `http://localhost:3000`

## 🎨 UI/UX Highlights

- **Liquid Glass Effects**: Frosted glass appearance with animated gradients
- **StarryNight Background**: Animated stars and shooting stars
- **Glassmorphism**: Modern blur effects on cards and inputs
- **Smooth Animations**: Liquid flow, shimmer, and glow effects
- **Responsive Design**: Works on desktop and mobile devices

## 📁 Project Structure

```
musik/
├── config/          # Database configuration
├── migrations/      # Database migrations
├── models/          # Sequelize models
├── routes/          # API routes
├── services/        # Business logic
├── seeders/         # Database seeders
└── public/          # Frontend files
    ├── index.html   # Login/Register page
    ├── home.html    # Home page
    ├── style.css    # Styles
    └── app.js       # Frontend logic
```

## 🔑 Default Admin Account

After seeding, you can login with:
- **Username**: admin
- **Password**: admin123

## 📝 License

This project is for educational purposes.

## 👨‍💻 Author

Developed as part of Web Service Development course.
