import { useEffect, useState } from "react";
import { apiRequest } from "../api";

function Profile() {
  const [user, setUser] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));

    async function loadPlaylists() {
      const data = await apiRequest("/playlists");
      setPlaylists(Array.isArray(data) ? data : []);
    }

    async function loadHistory() {
      const data = await apiRequest("/history");
      setHistory(Array.isArray(data) ? data : []);
    }

    loadPlaylists();
    loadHistory();
  }, []);

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "?";

  return (
    <main className="page">
      <h1>Profile</h1>

      <div className="profile-grid">
        <div className="card">
          <div className="profile-avatar">{initial}</div>

          <div className="profile-field">
            <div className="profile-field-label">Name</div>
            <div className="profile-field-value">{user?.name || "—"}</div>
          </div>

          <div className="profile-field">
            <div className="profile-field-label">User ID</div>
            <div className="profile-field-value">{user?.user_id || "—"}</div>
          </div>

          <div className="profile-field">
            <div className="profile-field-label">Email</div>
            <div className="profile-field-value">{user?.email || "—"}</div>
          </div>

          <button type="button">Edit Profile</button>
        </div>

        <div>
          <div className="card">
            <h2>My Playlists</h2>

            {playlists.length === 0 && (
              <p className="empty-state">No playlists yet.</p>
            )}

            <ul className="profile-section-list">
              {playlists.map((playlist) => (
                <li className="profile-list-row" key={playlist.playlist_id}>
                  <span className="profile-list-title">{playlist.name}</span>
                  <span className="profile-list-meta">
                    {playlist.description}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h2>Listening History</h2>

            {history.length === 0 && (
              <p className="empty-state">No listening history yet.</p>
            )}

            <ul className="profile-section-list">
              {history.map((entry, index) => (
                <li className="profile-list-row" key={index}>
                  <span className="profile-list-title">{entry.title}</span>
                  <span className="profile-list-meta">
                    {entry.artist_name}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="profile-two-col">
            <div className="card">
              <h2>Top Rated Songs</h2>
              <p className="empty-state">
                Coming soon — waiting on ratings backend.
              </p>
            </div>

            <div className="card">
              <h2>Most Listened Artists</h2>
              <p className="empty-state">
                Coming soon — waiting on ratings backend.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Profile;
