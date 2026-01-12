const express = require('express');
const axios = require('axios');
const { pool } = require('../config/database');

const router = express.Router();

const DEEZER_API = 'https://api.deezer.com';

// Middleware to check authentication
function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    next();
}

// Search tracks on Deezer
router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;

        if (!q) {
            return res.status(400).json({ error: 'Search query is required' });
        }

        const response = await axios.get(`${DEEZER_API}/search`, {
            params: { q, limit: 25 }
        });

        const tracks = response.data.data.map(track => ({
            id: track.id.toString(),
            title: track.title,
            artist: track.artist.name,
            album: track.album.title,
            cover_url: track.album.cover_medium,
            preview: track.preview,
            duration: track.duration
        }));

        res.json({ tracks });

    } catch (error) {
        console.error('Search error:', error.message);
        res.status(500).json({ error: 'Failed to search tracks' });
    }
});

// Get trending/chart tracks from Deezer
router.get('/trending', async (req, res) => {
    try {
        const response = await axios.get(`${DEEZER_API}/chart/0/tracks`, {
            params: { limit: 20 }
        });

        const tracks = response.data.data.map(track => ({
            id: track.id.toString(),
            title: track.title,
            artist: track.artist.name,
            cover_url: track.album.cover_medium,
            preview: track.preview,
            duration: track.duration,
            position: track.position
        }));

        res.json({ tracks });

    } catch (error) {
        console.error('Trending error:', error.message);
        res.status(500).json({ error: 'Failed to get trending tracks' });
    }
});

// Get detailed track information from Deezer
router.get('/track/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const response = await axios.get(`${DEEZER_API}/track/${id}`);
        const track = response.data;

        if (track.error) {
            return res.status(404).json({ error: 'Track not found' });
        }

        // Format duration to mm:ss
        const minutes = Math.floor(track.duration / 60);
        const seconds = track.duration % 60;
        const formattedDuration = `${minutes}:${seconds.toString().padStart(2, '0')}`;

        res.json({
            id: track.id.toString(),
            title: track.title,
            artist: {
                name: track.artist.name,
                picture: track.artist.picture_medium
            },
            album: {
                title: track.album.title,
                cover: track.album.cover_big,
                release_date: track.album.release_date
            },
            duration: track.duration,
            duration_formatted: formattedDuration,
            release_date: track.release_date,
            preview: track.preview,
            explicit: track.explicit_lyrics,
            rank: track.rank,
            link: track.link
        });

    } catch (error) {
        console.error('Track detail error:', error.message);
        res.status(500).json({ error: 'Failed to get track details' });
    }
});

// ==================== FAVORITES ====================

// Get user's favorites
router.get('/favorites', requireAuth, async (req, res) => {
    try {
        const [favorites] = await pool.execute(
            'SELECT * FROM favorites WHERE user_id = ? ORDER BY added_at DESC',
            [req.session.user.id]
        );

        res.json({ favorites });

    } catch (error) {
        console.error('Get favorites error:', error);
        res.status(500).json({ error: 'Failed to get favorites' });
    }
});

// Add to favorites
router.post('/favorites', requireAuth, async (req, res) => {
    try {
        const { track_id, title, artist, cover_url } = req.body;

        if (!track_id || !title || !artist) {
            return res.status(400).json({ error: 'Track ID, title, and artist are required' });
        }

        await pool.execute(
            'INSERT INTO favorites (user_id, track_id, title, artist, cover_url) VALUES (?, ?, ?, ?, ?)',
            [req.session.user.id, track_id, title, artist, cover_url || '']
        );

        res.status(201).json({ message: 'Added to favorites' });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Track already in favorites' });
        }
        console.error('Add favorite error:', error);
        res.status(500).json({ error: 'Failed to add to favorites' });
    }
});

// Remove from favorites
router.delete('/favorites/:trackId', requireAuth, async (req, res) => {
    try {
        const { trackId } = req.params;

        const [result] = await pool.execute(
            'DELETE FROM favorites WHERE user_id = ? AND track_id = ?',
            [req.session.user.id, trackId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Track not found in favorites' });
        }

        res.json({ message: 'Removed from favorites' });

    } catch (error) {
        console.error('Remove favorite error:', error);
        res.status(500).json({ error: 'Failed to remove from favorites' });
    }
});

// ==================== PLAYLISTS ====================

// Get user's playlists
router.get('/playlists', requireAuth, async (req, res) => {
    try {
        const [playlists] = await pool.execute(
            'SELECT * FROM playlists WHERE user_id = ? ORDER BY created_at DESC',
            [req.session.user.id]
        );

        // Get song count for each playlist
        for (let playlist of playlists) {
            const [songs] = await pool.execute(
                'SELECT COUNT(*) as count FROM playlist_songs WHERE playlist_id = ?',
                [playlist.id]
            );
            playlist.song_count = songs[0].count;
        }

        res.json({ playlists });

    } catch (error) {
        console.error('Get playlists error:', error);
        res.status(500).json({ error: 'Failed to get playlists' });
    }
});

// Create playlist
router.post('/playlists', requireAuth, async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || name.trim().length === 0) {
            return res.status(400).json({ error: 'Playlist name is required' });
        }

        const [result] = await pool.execute(
            'INSERT INTO playlists (user_id, name) VALUES (?, ?)',
            [req.session.user.id, name.trim()]
        );

        res.status(201).json({
            message: 'Playlist created',
            playlist: {
                id: result.insertId,
                name: name.trim()
            }
        });

    } catch (error) {
        console.error('Create playlist error:', error);
        res.status(500).json({ error: 'Failed to create playlist' });
    }
});

// Delete playlist
router.delete('/playlists/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.execute(
            'DELETE FROM playlists WHERE id = ? AND user_id = ?',
            [id, req.session.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Playlist not found' });
        }

        res.json({ message: 'Playlist deleted' });

    } catch (error) {
        console.error('Delete playlist error:', error);
        res.status(500).json({ error: 'Failed to delete playlist' });
    }
});

// Get songs in playlist
router.get('/playlists/:id/songs', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;

        // Verify playlist belongs to user
        const [playlists] = await pool.execute(
            'SELECT * FROM playlists WHERE id = ? AND user_id = ?',
            [id, req.session.user.id]
        );

        if (playlists.length === 0) {
            return res.status(404).json({ error: 'Playlist not found' });
        }

        const [songs] = await pool.execute(
            'SELECT * FROM playlist_songs WHERE playlist_id = ? ORDER BY added_at DESC',
            [id]
        );

        res.json({
            playlist: playlists[0],
            songs
        });

    } catch (error) {
        console.error('Get playlist songs error:', error);
        res.status(500).json({ error: 'Failed to get playlist songs' });
    }
});

// Add song to playlist
router.post('/playlists/:id/songs', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { track_id, title, artist, cover_url } = req.body;

        if (!track_id || !title || !artist) {
            return res.status(400).json({ error: 'Track ID, title, and artist are required' });
        }

        // Verify playlist belongs to user
        const [playlists] = await pool.execute(
            'SELECT * FROM playlists WHERE id = ? AND user_id = ?',
            [id, req.session.user.id]
        );

        if (playlists.length === 0) {
            return res.status(404).json({ error: 'Playlist not found' });
        }

        await pool.execute(
            'INSERT INTO playlist_songs (playlist_id, track_id, title, artist, cover_url) VALUES (?, ?, ?, ?, ?)',
            [id, track_id, title, artist, cover_url || '']
        );

        res.status(201).json({ message: 'Song added to playlist' });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Song already in playlist' });
        }
        console.error('Add to playlist error:', error);
        res.status(500).json({ error: 'Failed to add song to playlist' });
    }
});

// Remove song from playlist
router.delete('/playlists/:id/songs/:trackId', requireAuth, async (req, res) => {
    try {
        const { id, trackId } = req.params;

        // Verify playlist belongs to user
        const [playlists] = await pool.execute(
            'SELECT * FROM playlists WHERE id = ? AND user_id = ?',
            [id, req.session.user.id]
        );

        if (playlists.length === 0) {
            return res.status(404).json({ error: 'Playlist not found' });
        }

        const [result] = await pool.execute(
            'DELETE FROM playlist_songs WHERE playlist_id = ? AND track_id = ?',
            [id, trackId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Song not found in playlist' });
        }

        res.json({ message: 'Song removed from playlist' });

    } catch (error) {
        console.error('Remove from playlist error:', error);
        res.status(500).json({ error: 'Failed to remove song from playlist' });
    }
});

module.exports = router;
