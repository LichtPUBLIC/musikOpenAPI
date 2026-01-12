const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

const router = express.Router();

// Middleware to check admin authentication
async function requireAdmin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    // Check if user is admin
    try {
        const [users] = await pool.execute(
            'SELECT role FROM users WHERE id = ?',
            [req.session.user.id]
        );

        if (users.length === 0 || users[0].role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        next();
    } catch (error) {
        return res.status(500).json({ error: 'Authorization check failed' });
    }
}

// Get all users
router.get('/users', requireAdmin, async (req, res) => {
    try {
        const [users] = await pool.execute(
            `SELECT u.id, u.username, u.api_key, u.role, u.created_at,
             (SELECT COUNT(*) FROM favorites WHERE user_id = u.id) as favorites_count,
             (SELECT COUNT(*) FROM playlists WHERE user_id = u.id) as playlists_count
             FROM users u ORDER BY u.created_at DESC`
        );

        res.json({ users });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Failed to get users' });
    }
});

// Get single user with details
router.get('/users/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        // Get user info
        const [users] = await pool.execute(
            'SELECT id, username, api_key, role, created_at FROM users WHERE id = ?',
            [id]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Get favorites
        const [favorites] = await pool.execute(
            'SELECT * FROM favorites WHERE user_id = ? ORDER BY added_at DESC',
            [id]
        );

        // Get playlists with song counts
        const [playlists] = await pool.execute(
            `SELECT p.*, 
             (SELECT COUNT(*) FROM playlist_songs WHERE playlist_id = p.id) as song_count
             FROM playlists p WHERE p.user_id = ? ORDER BY p.created_at DESC`,
            [id]
        );

        res.json({
            user: users[0],
            favorites,
            playlists
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to get user details' });
    }
});

// Update user
router.put('/users/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { username, password, role } = req.body;

        // Check if user exists
        const [existing] = await pool.execute('SELECT id FROM users WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Build update query
        let query = 'UPDATE users SET ';
        const params = [];
        const updates = [];

        if (username) {
            updates.push('username = ?');
            params.push(username);
        }

        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            updates.push('password = ?');
            params.push(hashedPassword);
        }

        if (role && ['user', 'admin'].includes(role)) {
            updates.push('role = ?');
            params.push(role);
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No valid fields to update' });
        }

        query += updates.join(', ') + ' WHERE id = ?';
        params.push(id);

        await pool.execute(query, params);

        res.json({ message: 'User updated successfully' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Username already exists' });
        }
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
});

// Delete user
router.delete('/users/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        // Don't allow deleting yourself
        if (parseInt(id) === req.session.user.id) {
            return res.status(400).json({ error: 'Cannot delete your own account' });
        }

        const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

// Get user's favorites (for admin view)
router.get('/users/:id/favorites', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [favorites] = await pool.execute(
            'SELECT * FROM favorites WHERE user_id = ? ORDER BY added_at DESC',
            [id]
        );

        res.json({ favorites });
    } catch (error) {
        console.error('Get user favorites error:', error);
        res.status(500).json({ error: 'Failed to get favorites' });
    }
});

// Get user's playlists with songs (for admin view)
router.get('/users/:id/playlists', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [playlists] = await pool.execute(
            'SELECT * FROM playlists WHERE user_id = ? ORDER BY created_at DESC',
            [id]
        );

        // Get songs for each playlist
        for (let playlist of playlists) {
            const [songs] = await pool.execute(
                'SELECT * FROM playlist_songs WHERE playlist_id = ?',
                [playlist.id]
            );
            playlist.songs = songs;
        }

        res.json({ playlists });
    } catch (error) {
        console.error('Get user playlists error:', error);
        res.status(500).json({ error: 'Failed to get playlists' });
    }
});

// Check if current user is admin
router.get('/check', async (req, res) => {
    if (!req.session.user) {
        return res.json({ isAdmin: false });
    }

    try {
        const [users] = await pool.execute(
            'SELECT role FROM users WHERE id = ?',
            [req.session.user.id]
        );

        res.json({ isAdmin: users.length > 0 && users[0].role === 'admin' });
    } catch (error) {
        res.json({ isAdmin: false });
    }
});

module.exports = router;
