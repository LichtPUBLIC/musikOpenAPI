# 🎵 MusikApp - Aplikasi Streaming Musik

Aplikasi streaming musik berbasis web modern dengan tema StarryNight yang indah dan efek UI liquid glass.

## ✨ Fitur

- 🔐 Autentikasi pengguna (Login & Register)
- 🎵 Pencarian dan penemuan musik
- ❤️ Manajemen favorit
- 📝 Pembuatan dan pengelolaan playlist
- ⚙️ Pengaturan pengguna
- 👨‍💼 Panel admin
- 🌟 Tema StarryNight premium dengan latar belakang animasi
- 💎 Efek UI liquid glass dan glassmorphism

## 🚀 Teknologi yang Digunakan

- **Backend**: Node.js, Express.js
- **Database**: Sequelize ORM
- **Frontend**: HTML, CSS, JavaScript
- **Tema UI**: StarryNight dengan efek liquid glass
- **Autentikasi**: Session-based authentication

## 📦 Instalasi

1. Clone repository
```bash
git clone https://github.com/LichtPUBLIC/MusikOpenAPI.git
cd MusikOpenAPI
```

2. Install dependencies
```bash
npm install
```

3. Konfigurasi environment variables
```bash
# Buat file .env dan konfigurasi pengaturan database Anda
```

4. Jalankan migrasi database
```bash
npx sequelize-cli db:migrate
```

5. Seed database (opsional)
```bash
npx sequelize-cli db:seed:all
```

6. Jalankan aplikasi
```bash
npm start
```

Aplikasi akan tersedia di `http://localhost:3000`

## 🎨 Keunggulan UI/UX

- **Efek Liquid Glass**: Tampilan frosted glass dengan gradien animasi
- **Latar Belakang StarryNight**: Bintang dan bintang jatuh yang beranimasi
- **Glassmorphism**: Efek blur modern pada kartu dan input
- **Animasi Halus**: Efek liquid flow, shimmer, dan glow
- **Desain Responsif**: Berfungsi di desktop dan perangkat mobile

## 📁 Struktur Project

```
musik/
├── config/          # Konfigurasi database
├── migrations/      # Migrasi database
├── models/          # Model Sequelize
├── routes/          # Route API
├── services/        # Logika bisnis
├── seeders/         # Seeder database
└── public/          # File frontend
    ├── index.html   # Halaman Login/Register
    ├── home.html    # Halaman Home
    ├── style.css    # Styles
    └── app.js       # Logika frontend
```

## 🔑 Akun Admin Default

Setelah seeding, Anda dapat login dengan:
- **Username**: admin
- **Password**: admin123

## 📝 Lisensi

Project ini dibuat untuk tujuan edukasi.

## 👨‍💻 Pembuat

Dikembangkan sebagai bagian dari mata kuliah Pengembangan Web Service.

