// ==================== State Management ====================
let currentUser = null;
let selectedTrack = null;
let currentAudio = null;

// ==================== Initialization ====================
async function initPage(page) {
    const sessionOk = await checkSession();
    if (!sessionOk) return;

    setupCommonListeners();

    switch (page) {
        case 'home':
            setupHomeListeners();
            loadTrending();
            break;
        case 'favorites':
            loadFavorites();
            break;
        case 'playlists':
            setupPlaylistListeners();
            loadPlaylists();
            break;
        case 'settings':
            loadSettings();
            break;
    }
}

function setupCommonListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('active');
                stopAudio();
            }
        });
    });
}

function setupHomeListeners() {
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');

    if (searchBtn) searchBtn.addEventListener('click', handleSearch);
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSearch();
        });
    }
}

function setupPlaylistListeners() {
    const form = document.getElementById('create-playlist-form');
    if (form) {
        form.addEventListener('submit', handleCreatePlaylist);
    }
}

// ==================== Auth Functions ====================
async function checkSession() {
    try {
        const response = await fetch('/api/session');
        const data = await response.json();

        if (data.loggedIn) {
            currentUser = data.user;
            updateUserDisplay();
            await checkAdminStatus();
            return true;
        } else {
            window.location.href = '/';
            return false;
        }
    } catch (error) {
        console.error('Session check error:', error);
        window.location.href = '/';
        return false;
    }
}

async function checkAdminStatus() {
    try {
        const res = await fetch('/admin/check');
        const data = await res.json();

        if (data.isAdmin) {
            const adminNav = document.getElementById('admin-nav');
            if (adminNav) adminNav.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Admin check error:', error);
    }
}

function updateUserDisplay() {
    const displayUsername = document.getElementById('display-username');
    if (displayUsername) displayUsername.textContent = currentUser.username;

    const userApiKey = document.getElementById('user-api-key');
    if (userApiKey) userApiKey.textContent = currentUser.apiKey;
}

async function handleLogout() {
    try {
        await fetch('/auth/logout', { method: 'POST' });
        window.location.href = '/';
    } catch (error) {
        showToast('Logout failed', 'error');
    }
}

// ==================== Music Functions ====================
async function loadTrending() {
    const container = document.getElementById('trending-tracks');
    if (!container) return;

    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    try {
        const response = await fetch('/music/trending');
        const data = await response.json();

        if (data.tracks && data.tracks.length > 0) {
            container.innerHTML = data.tracks.map((track, index) =>
                createTrackCard(track, index + 1)
            ).join('');
        } else {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🎵</div><p>No trending tracks available</p></div>';
        }
    } catch (error) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Failed to load trending tracks</p></div>';
    }
}

async function handleSearch() {
    const query = document.getElementById('search-input').value.trim();
    if (!query) {
        showToast('Please enter a search term', 'error');
        return;
    }

    const resultsSection = document.getElementById('search-results');
    const container = document.getElementById('search-tracks');
    if (!resultsSection || !container) return;

    resultsSection.classList.remove('hidden');
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    try {
        const response = await fetch(`/music/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data.tracks && data.tracks.length > 0) {
            container.innerHTML = data.tracks.map(track => createTrackCard(track)).join('');
        } else {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🔍</div><p>No tracks found</p></div>';
        }
    } catch (error) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Search failed</p></div>';
    }
}

function createTrackCard(track, position = null) {
    const positionBadge = position ? `<div class="track-position">${position}</div>` : '';
    const trackId = track.id || track.track_id;

    return `
        <div class="track-card" onclick="showTrackDetail('${trackId}')">
            <div class="track-cover">
                ${positionBadge}
                <img src="${track.cover_url || 'https://via.placeholder.com/200?text=Music'}" alt="${escapeHtml(track.title)}">
                <div class="track-overlay">
                    <button class="overlay-btn overlay-btn-fav" onclick="event.stopPropagation(); addToFavorite('${trackId}', '${escapeJs(track.title)}', '${escapeJs(track.artist)}', '${track.cover_url || ''}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                    </button>
                    <button class="overlay-btn overlay-btn-add" onclick="event.stopPropagation(); showAddToPlaylistModal('${trackId}', '${escapeJs(track.title)}', '${escapeJs(track.artist)}', '${track.cover_url || ''}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="track-info">
                <div class="track-title">${escapeHtml(track.title)}</div>
                <div class="track-artist">${escapeHtml(track.artist)}</div>
            </div>
        </div>
    `;
}

// ==================== Track Detail ====================
async function showTrackDetail(trackId) {
    const modal = document.getElementById('track-detail-modal');
    const content = document.getElementById('track-detail-content');
    if (!modal || !content) return;

    modal.classList.add('active');
    content.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    try {
        const response = await fetch(`/music/track/${trackId}`);
        const track = await response.json();

        if (response.ok) {
            content.innerHTML = `
                <div class="track-detail-hero">
                    <img src="${track.album.cover || 'https://via.placeholder.com/200?text=Music'}" alt="${escapeHtml(track.title)}" class="track-detail-cover">
                    <div class="track-detail-info">
                        <h2>${escapeHtml(track.title)}</h2>
                        <div class="track-detail-artist">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="meta-icon">
                                <path d="M12 14c4 0 6-2 6-5s-2-5-6-5-6 2-6 5 2 5 6 5z"></path>
                                <path d="M16 19c0-3-2-5-4-5s-4 2-4 5"></path>
                            </svg>
                            ${escapeHtml(track.artist.name)}
                        </div>
                        <div class="track-detail-meta">
                            <div class="track-meta-item">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="meta-icon">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                                <span>${escapeHtml(track.album.title)}</span>
                            </div>
                            <div class="track-meta-item">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="meta-icon">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                    <line x1="16" y1="2" x2="16" y2="6"></line>
                                    <line x1="8" y1="2" x2="8" y2="6"></line>
                                    <line x1="3" y1="10" x2="21" y2="10"></line>
                                </svg>
                                <span>${formatDate(track.release_date)}</span>
                            </div>
                            <div class="track-meta-item">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="meta-icon">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <polyline points="12 6 12 12 16 14"></polyline>
                                </svg>
                                <span>${track.duration_formatted}</span>
                            </div>
                            ${track.explicit ? '<div class="track-meta-item track-meta-explicit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="meta-icon"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></svg><span>Explicit</span></div>' : ''}
                        </div>
                    </div>
                </div>
                ${track.preview ? `
                <div class="audio-player">
                    <div class="audio-player-controls">
                        <button id="play-btn" class="play-btn" onclick="togglePlayPreview('${track.preview}')">
                            <svg viewBox="0 0 24 24" fill="currentColor" stroke="none">
                                <polygon points="5 3 19 12 5 21 5 3"></polygon>
                            </svg>
                        </button>
                        <div class="volume-control" style="flex: 1; margin-top: 0;">
                            <span id="volume-icon" class="volume-icon" onclick="toggleMute()">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                                </svg>
                            </span>
                            <input type="range" id="volume-slider" class="volume-slider" min="0" max="100" value="80" onchange="setVolume(this.value)">
                            <span id="volume-value" class="volume-value">80%</span>
                        </div>
                    </div>
                </div>
                ` : '<p style="color: var(--text-muted); margin-top: 16px;">No preview available</p>'}
                <div class="track-detail-actions">
                    <button class="btn btn-action btn-action-fav" onclick="addToFavorite('${track.id}', '${escapeJs(track.title)}', '${escapeJs(track.artist.name)}', '${track.album.cover || ''}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                        ADD TO FAVORITES
                    </button>
                    <button class="btn btn-action btn-action-add" onclick="showAddToPlaylistModal('${track.id}', '${escapeJs(track.title)}', '${escapeJs(track.artist.name)}', '${track.album.cover || ''}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        ADD TO PLAYLIST
                    </button>
                    ${track.link ? `<a href="${track.link}" target="_blank" class="btn btn-action btn-action-link">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                            <polyline points="15 3 21 3 21 9"></polyline>
                            <line x1="10" y1="14" x2="21" y2="3"></line>
                        </svg>
                        OPEN IN DEEZER
                    </a>` : ''}
                </div>
            `;
        } else {
            content.innerHTML = '<div class="empty-state"><div class="empty-state-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg></div><p>Failed to load track details</p></div>';
        }
    } catch (error) {
        content.innerHTML = '<div class="empty-state"><div class="empty-state-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg></div><p>Failed to load track details</p></div>';
    }
}

// ==================== Favorites Functions ====================
async function loadFavorites() {
    const container = document.getElementById('favorites-tracks');
    const countEl = document.getElementById('favorites-count');
    if (!container) return;

    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    try {
        const response = await fetch('/music/favorites');
        const data = await response.json();

        if (countEl) countEl.textContent = `${data.favorites?.length || 0} songs`;

        if (data.favorites && data.favorites.length > 0) {
            container.innerHTML = data.favorites.map(track => createFavoriteCard(track)).join('');
        } else {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">💔</div><p>No favorites yet. Go to Home to add some songs!</p></div>';
        }
    } catch (error) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Failed to load favorites</p></div>';
    }
}

function createFavoriteCard(track) {
    return `
        <div class="track-card" onclick="showTrackDetail('${track.track_id}')">
            <div class="track-cover">
                <img src="${track.cover_url || 'https://via.placeholder.com/200?text=Music'}" alt="${escapeHtml(track.title)}">
                <div class="track-overlay">
                    <button class="overlay-btn overlay-btn-delete" onclick="event.stopPropagation(); removeFromFavorite('${track.track_id}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                    </button>
                    <button class="overlay-btn overlay-btn-add" onclick="event.stopPropagation(); showAddToPlaylistModal('${track.track_id}', '${escapeJs(track.title)}', '${escapeJs(track.artist)}', '${track.cover_url || ''}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="track-info">
                <div class="track-title">${escapeHtml(track.title)}</div>
                <div class="track-artist">${escapeHtml(track.artist)}</div>
            </div>
        </div>
    `;
}

async function addToFavorite(trackId, title, artist, coverUrl) {
    try {
        const response = await fetch('/music/favorites', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                track_id: trackId,
                title: title,
                artist: artist,
                cover_url: coverUrl
            })
        });

        const data = await response.json();

        if (response.ok) {
            showToast('Added to favorites! ❤️', 'success');
            if (document.getElementById('favorites-tracks')) loadFavorites();
        } else {
            showToast(data.error, 'error');
        }
    } catch (error) {
        showToast('Failed to add to favorites', 'error');
    }
}

async function removeFromFavorite(trackId) {
    try {
        const response = await fetch(`/music/favorites/${trackId}`, { method: 'DELETE' });

        if (response.ok) {
            showToast('Removed from favorites', 'info');
            loadFavorites();
        } else {
            const data = await response.json();
            showToast(data.error, 'error');
        }
    } catch (error) {
        showToast('Failed to remove from favorites', 'error');
    }
}

// ==================== Playlist Functions ====================
async function loadPlaylists() {
    const container = document.getElementById('playlists-container');
    if (!container) return;

    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    try {
        const response = await fetch('/music/playlists');
        const data = await response.json();

        if (data.playlists && data.playlists.length > 0) {
            container.innerHTML = data.playlists.map(playlist => createPlaylistCard(playlist)).join('');
        } else {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📂</div><p>No playlists yet. Create one!</p></div>';
        }
    } catch (error) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Failed to load playlists</p></div>';
    }
}

function createPlaylistCard(playlist) {
    return `
        <div class="playlist-card">
            <div class="playlist-header">
                <div>
                    <div class="playlist-name">📝 ${escapeHtml(playlist.name)}</div>
                    <div class="playlist-count">${playlist.song_count || 0} songs</div>
                </div>
                <div class="playlist-actions">
                    <button class="btn btn-sm btn-secondary" onclick="viewPlaylist(${playlist.id}, '${escapeJs(playlist.name)}')">
                        👁️ View
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deletePlaylist(${playlist.id})">
                        🗑️
                    </button>
                </div>
            </div>
        </div>
    `;
}

function showCreatePlaylistModal() {
    const nameInput = document.getElementById('playlist-name');
    if (nameInput) nameInput.value = '';
    document.getElementById('create-playlist-modal').classList.add('active');
}

async function handleCreatePlaylist(e) {
    e.preventDefault();
    const name = document.getElementById('playlist-name').value.trim();

    try {
        const response = await fetch('/music/playlists', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });

        const data = await response.json();

        if (response.ok) {
            showToast('Playlist created! 🎉', 'success');
            closeModal('create-playlist-modal');
            loadPlaylists();
        } else {
            showToast(data.error, 'error');
        }
    } catch (error) {
        showToast('Failed to create playlist', 'error');
    }
}

async function deletePlaylist(playlistId) {
    if (!confirm('Delete this playlist?')) return;

    try {
        const response = await fetch(`/music/playlists/${playlistId}`, { method: 'DELETE' });

        if (response.ok) {
            showToast('Playlist deleted', 'info');
            loadPlaylists();
        } else {
            const data = await response.json();
            showToast(data.error, 'error');
        }
    } catch (error) {
        showToast('Failed to delete playlist', 'error');
    }
}

async function showAddToPlaylistModal(trackId, title, artist, coverUrl) {
    selectedTrack = { trackId, title, artist, coverUrl };

    const container = document.getElementById('playlist-select-list');
    if (!container) return;

    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    document.getElementById('add-to-playlist-modal').classList.add('active');

    try {
        const response = await fetch('/music/playlists');
        const data = await response.json();

        if (data.playlists && data.playlists.length > 0) {
            container.innerHTML = data.playlists.map(playlist => `
                <div class="playlist-select-item" onclick="addToPlaylist(${playlist.id})">
                    <span>📝 ${escapeHtml(playlist.name)}</span>
                    <span style="color: var(--text-muted)">${playlist.song_count || 0} songs</span>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📂</div><p>No playlists. Create one first!</p></div>';
        }
    } catch (error) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Failed to load playlists</p></div>';
    }
}

async function addToPlaylist(playlistId) {
    if (!selectedTrack) return;

    try {
        const response = await fetch(`/music/playlists/${playlistId}/songs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                track_id: selectedTrack.trackId,
                title: selectedTrack.title,
                artist: selectedTrack.artist,
                cover_url: selectedTrack.coverUrl
            })
        });

        const data = await response.json();

        if (response.ok) {
            showToast('Added to playlist! 🎵', 'success');
            closeModal('add-to-playlist-modal');
            if (document.getElementById('playlists-container')) loadPlaylists();
        } else {
            showToast(data.error, 'error');
        }
    } catch (error) {
        showToast('Failed to add to playlist', 'error');
    }
}

async function viewPlaylist(playlistId, playlistName) {
    const nameEl = document.getElementById('view-playlist-name');
    const container = document.getElementById('playlist-songs');
    if (!container) return;

    if (nameEl) nameEl.textContent = playlistName;
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    document.getElementById('view-playlist-modal').classList.add('active');

    try {
        const response = await fetch(`/music/playlists/${playlistId}/songs`);
        const data = await response.json();

        if (data.songs && data.songs.length > 0) {
            container.innerHTML = data.songs.map(song => `
                <div class="playlist-select-item">
                    <div style="display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick="showTrackDetail('${song.track_id}')">
                        <img src="${song.cover_url || 'https://via.placeholder.com/40?text=🎵'}" alt="${escapeHtml(song.title)}" style="width: 40px; height: 40px; border-radius: 8px; object-fit: cover;">
                        <div>
                            <div style="font-weight: 600;">${escapeHtml(song.title)}</div>
                            <div style="color: var(--text-secondary); font-size: 0.85rem;">${escapeHtml(song.artist)}</div>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-danger" onclick="removeFromPlaylist(${playlistId}, '${song.track_id}', '${escapeJs(playlistName)}')">🗑️</button>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🎵</div><p>No songs in this playlist</p></div>';
        }
    } catch (error) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Failed to load songs</p></div>';
    }
}

async function removeFromPlaylist(playlistId, trackId, playlistName) {
    try {
        const response = await fetch(`/music/playlists/${playlistId}/songs/${trackId}`, { method: 'DELETE' });

        if (response.ok) {
            showToast('Song removed', 'info');
            viewPlaylist(playlistId, playlistName);
            loadPlaylists();
        } else {
            const data = await response.json();
            showToast(data.error, 'error');
        }
    } catch (error) {
        showToast('Failed to remove song', 'error');
    }
}

// ==================== Settings Functions ====================
async function loadSettings() {
    updateUserDisplay();

    const accountUsername = document.getElementById('account-username');
    const accountId = document.getElementById('account-id');

    if (accountUsername) accountUsername.textContent = currentUser.username;
    if (accountId) accountId.textContent = currentUser.id;

    // Load stats
    try {
        const [favRes, playRes] = await Promise.all([
            fetch('/music/favorites'),
            fetch('/music/playlists')
        ]);

        const favData = await favRes.json();
        const playData = await playRes.json();

        const statFav = document.getElementById('stat-favorites');
        const statPlay = document.getElementById('stat-playlists');

        if (statFav) statFav.textContent = favData.favorites?.length || 0;
        if (statPlay) statPlay.textContent = playData.playlists?.length || 0;
    } catch (error) {
        console.error('Failed to load stats:', error);
    }
}

function copyApiKey() {
    const apiKey = document.getElementById('user-api-key').textContent;
    navigator.clipboard.writeText(apiKey).then(() => {
        showToast('API Key copied! 📋', 'success');
    }).catch(() => {
        showToast('Failed to copy', 'error');
    });
}

// ==================== Utility Functions ====================
function closeModal(modalId) {
    document.getElementById(modalId)?.classList.remove('active');
    stopAudio();
}

function playPreview(url) {
    stopAudio();
    currentAudio = new Audio(url);
    currentAudio.volume = 0.8;
    currentAudio.play();
    showToast('Playing preview... 🎧', 'info');
}

function togglePlayPreview(url) {
    const playBtn = document.getElementById('play-btn');

    if (currentAudio && !currentAudio.paused) {
        currentAudio.pause();
        if (playBtn) {
            playBtn.textContent = '▶️';
            playBtn.classList.remove('playing');
        }
    } else {
        if (!currentAudio || currentAudio.src !== url) {
            stopAudio();
            currentAudio = new Audio(url);
            const volumeSlider = document.getElementById('volume-slider');
            currentAudio.volume = volumeSlider ? volumeSlider.value / 100 : 0.8;

            currentAudio.onended = () => {
                if (playBtn) {
                    playBtn.textContent = '▶️';
                    playBtn.classList.remove('playing');
                }
            };
        }
        currentAudio.play();
        if (playBtn) {
            playBtn.textContent = '⏸️';
            playBtn.classList.add('playing');
        }
        showToast('Playing preview... 🎧', 'info');
    }
}

function setVolume(value) {
    if (currentAudio) {
        currentAudio.volume = value / 100;
    }
    const volumeValue = document.getElementById('volume-value');
    const volumeIcon = document.getElementById('volume-icon');

    if (volumeValue) volumeValue.textContent = `${value}%`;
    if (volumeIcon) {
        if (value == 0) {
            volumeIcon.textContent = '🔇';
        } else if (value < 50) {
            volumeIcon.textContent = '🔉';
        } else {
            volumeIcon.textContent = '🔊';
        }
    }
}

function toggleMute() {
    const volumeSlider = document.getElementById('volume-slider');
    const volumeIcon = document.getElementById('volume-icon');

    if (!volumeSlider) return;

    if (volumeSlider.value > 0) {
        volumeSlider.dataset.lastVolume = volumeSlider.value;
        volumeSlider.value = 0;
        setVolume(0);
    } else {
        const lastVolume = volumeSlider.dataset.lastVolume || 80;
        volumeSlider.value = lastVolume;
        setVolume(lastVolume);
    }
}

function stopAudio() {
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    const playBtn = document.getElementById('play-btn');
    if (playBtn) {
        playBtn.textContent = '▶️';
        playBtn.classList.remove('playing');
    }
}

function formatDate(dateStr) {
    if (!dateStr) return 'Unknown';
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function escapeJs(text) {
    if (!text) return '';
    return text.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"');
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
