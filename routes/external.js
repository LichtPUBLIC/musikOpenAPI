const express = require('express');
const { pool } = require('../config/database');

const router = express.Router();

// GET /api/external/user-data
// Returns all favorites and playlists for a user based on API key
router.get('/user-data', async (req, res) => {
    try {
        const { apiKey } = req.query;

        // Validate API key presence
        if (!apiKey) {
            return res.status(400).json({
                error: 'API key is required',
                message: 'Please provide apiKey query parameter'
            });
        }

        // Find user by API key
        const [users] = await pool.execute(
            'SELECT id, username FROM users WHERE api_key = ?',
            [apiKey]
        );

        // If no user found, return 401
        if (users.length === 0) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Invalid API key'
            });
        }

        const user = users[0];

        // Get user's favorites
        const [favorites] = await pool.execute(
            'SELECT track_id, title, artist, cover_url, added_at FROM favorites WHERE user_id = ? ORDER BY added_at DESC',
            [user.id]
        );

        // Get user's playlists with their songs
        const [playlists] = await pool.execute(
            'SELECT id, name, created_at FROM playlists WHERE user_id = ? ORDER BY created_at DESC',
            [user.id]
        );

        // Get songs for each playlist
        const playlistsWithSongs = await Promise.all(
            playlists.map(async (playlist) => {
                const [songs] = await pool.execute(
                    'SELECT track_id, title, artist, cover_url, added_at FROM playlist_songs WHERE playlist_id = ? ORDER BY added_at DESC',
                    [playlist.id]
                );
                return {
                    ...playlist,
                    songs
                };
            })
        );

        // Return complete user data
        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    username: user.username
                },
                favorites: favorites,
                playlists: playlistsWithSongs,
                stats: {
                    total_favorites: favorites.length,
                    total_playlists: playlists.length,
                    total_playlist_songs: playlistsWithSongs.reduce((acc, p) => acc + p.songs.length, 0)
                }
            }
        });

    } catch (error) {
        console.error('External API error:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to retrieve user data'
        });
    }
});

module.exports = router;
