import { useEffect, useState } from "react";
import { apiRequest } from "../api";

function Playlists() {
  const [playlists, setPlaylists] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  // Loads playlists for logged-in user
  async function loadPlaylists() {
    const data = await apiRequest("/playlists");
    setPlaylists(data);
  }

  useEffect(() => {
    loadPlaylists();
  }, []);

  // Creates a new playlist
  async function createPlaylist(e) {
    e.preventDefault();

    await apiRequest("/playlists", {
      method: "POST",
      body: JSON.stringify({ name, description }),
    });

    setName("");
    setDescription("");
    loadPlaylists();
  }

  // Deletes a playlist
  async function deletePlaylist(id) {
    await apiRequest(`/playlists/${id}`, {
      method: "DELETE",
    });

    loadPlaylists();
  }

  return (
    <main className="page">
      <h1>My Playlists</h1>

      <form onSubmit={createPlaylist} className="card">
        <h2>Create Playlist</h2>

        <label>Playlist Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Road Trip Mix"
        />

        <label>Description</label>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Songs for driving"
        />

        <button type="submit">Create Playlist</button>
      </form>

      <div className="playlist-list">
        {playlists.map((playlist) => (
          <div className="card" key={playlist.playlist_id}>
            <h3>{playlist.name}</h3>
            <p>{playlist.description}</p>

            <button onClick={() => deletePlaylist(playlist.playlist_id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}

export default Playlists;