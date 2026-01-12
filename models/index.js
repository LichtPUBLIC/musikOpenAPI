// Models index file - exports all models
const pool = require('../config/database');

// User model methods
const User = {
    findById: async (id) => {
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
        return rows[0];
    },
    findByUsername: async (username) => {
        const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        return rows[0];
    },
    findByApiKey: async (apiKey) => {
        const [rows] = await pool.query('SELECT * FROM users WHERE api_key = ?', [apiKey]);
        return rows[0];
    },
    create: async (data) => {
        const [result] = await pool.query(
            'INSERT INTO users (username, password, api_key) VALUES (?, ?, ?)',
            [data.username, data.password, data.apiKey]
        );
        return result.insertId;
    }
};

// Favorites model methods
const Favorite = {
    findByUserId: async (userId) => {
        const [rows] = await pool.query('SELECT * FROM favorites WHERE user_id = ? ORDER BY created_at DESC', [userId]);
        return rows;
    },
    create: async (data) => {
        const [result] = await pool.query(
            'INSERT INTO favorites (user_id, track_id, title, artist, cover_url) VALUES (?, ?, ?, ?, ?)',
            [data.userId, data.trackId, data.title, data.artist, data.coverUrl]
        );
        return result.insertId;
    },
    delete: async (userId, trackId) => {
        await pool.query('DELETE FROM favorites WHERE user_id = ? AND track_id = ?', [userId, trackId]);
    }
};

// Playlist model methods
const Playlist = {
    findByUserId: async (userId) => {
        const [rows] = await pool.query(`
            SELECT p.*, COUNT(ps.id) as song_count 
            FROM playlists p 
            LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id 
            WHERE p.user_id = ? 
            GROUP BY p.id 
            ORDER BY p.created_at DESC
        `, [userId]);
        return rows;
    },
    findById: async (id) => {
        const [rows] = await pool.query('SELECT * FROM playlists WHERE id = ?', [id]);
        return rows[0];
    },
    create: async (data) => {
        const [result] = await pool.query(
            'INSERT INTO playlists (user_id, name) VALUES (?, ?)',
            [data.userId, data.name]
        );
        return result.insertId;
    },
    delete: async (id) => {
        await pool.query('DELETE FROM playlists WHERE id = ?', [id]);
    }
};

// PlaylistSong model methods
const PlaylistSong = {
    findByPlaylistId: async (playlistId) => {
        const [rows] = await pool.query('SELECT * FROM playlist_songs WHERE playlist_id = ?', [playlistId]);
        return rows;
    },
    create: async (data) => {
        const [result] = await pool.query(
            'INSERT INTO playlist_songs (playlist_id, track_id, title, artist, cover_url) VALUES (?, ?, ?, ?, ?)',
            [data.playlistId, data.trackId, data.title, data.artist, data.coverUrl]
        );
        return result.insertId;
    },
    delete: async (playlistId, trackId) => {
        await pool.query('DELETE FROM playlist_songs WHERE playlist_id = ? AND track_id = ?', [playlistId, trackId]);
    }
};

module.exports = {
    User,
    Favorite,
    Playlist,
    PlaylistSong
};
