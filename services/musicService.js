// Music Service - handles Deezer API calls
const axios = require('axios');

const DEEZER_API = 'https://api.deezer.com';

class MusicService {
    async search(query, limit = 20) {
        try {
            const response = await axios.get(`${DEEZER_API}/search`, {
                params: { q: query, limit }
            });
            return response.data.data.map(this.formatTrack);
        } catch (error) {
            console.error('Deezer search error:', error);
            throw new Error('Search failed');
        }
    }

    async getTrending(limit = 20) {
        try {
            const response = await axios.get(`${DEEZER_API}/chart/0/tracks`, {
                params: { limit }
            });
            return response.data.data.map(this.formatTrack);
        } catch (error) {
            console.error('Deezer trending error:', error);
            throw new Error('Failed to get trending');
        }
    }

    async getTrack(id) {
        try {
            const response = await axios.get(`${DEEZER_API}/track/${id}`);
            return this.formatTrackDetail(response.data);
        } catch (error) {
            console.error('Deezer track error:', error);
            throw new Error('Failed to get track');
        }
    }

    formatTrack(track) {
        return {
            id: track.id,
            title: track.title,
            artist: track.artist.name,
            album: track.album.title,
            cover_url: track.album.cover_medium,
            preview: track.preview
        };
    }

    formatTrackDetail(track) {
        const durationMinutes = Math.floor(track.duration / 60);
        const durationSeconds = track.duration % 60;

        return {
            id: track.id,
            title: track.title,
            duration: track.duration,
            duration_formatted: `${durationMinutes}:${String(durationSeconds).padStart(2, '0')}`,
            preview: track.preview,
            explicit: track.explicit_lyrics,
            release_date: track.release_date,
            link: track.link,
            artist: {
                id: track.artist.id,
                name: track.artist.name,
                picture: track.artist.picture_medium
            },
            album: {
                id: track.album.id,
                title: track.album.title,
                cover: track.album.cover_medium,
                release_date: track.album.release_date
            }
        };
    }
}

module.exports = new MusicService();
