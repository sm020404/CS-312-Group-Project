import { useEffect, useState } from "react";
import { apiRequest } from "../api";

function Home() {
  const [songs, setSongs] = useState([]);

  // Loads songs from the backend
  useEffect(() => {
    async function loadSongs() {
      const data = await apiRequest("/songs");
      setSongs(data);
    }

    loadSongs();
  }, []);

  return (
    <main className="page">
      <h1>Music Library</h1>

      <input
        className="search"
        placeholder="Search songs, artists, albums, or genres..."
      />

      <div className="song-list">
        {songs.length === 0 && (
          <p className="empty-state">No songs in the library yet.</p>
        )}

        {songs.map((song) => (
          <div className="song-card" key={song.song_id}>
            <img src={song.cover_url} alt={song.title} />

            <div>
              <h3>{song.title}</h3>
              <p>{song.artist}</p>
              <p>
                {song.album} • {song.genre}
              </p>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default Home;