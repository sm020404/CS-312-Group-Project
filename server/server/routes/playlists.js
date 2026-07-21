const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Get all playlists for logged-in user
router.get("/", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM playlists WHERE user_id = $1 ORDER BY playlist_id",
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Could not get playlists", error: error.message });
  }
});

// Create playlist
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, description } = req.body;

    const result = await pool.query(
      `INSERT INTO playlists (user_id, name, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.user.id, name, description]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Could not create playlist", error: error.message });
  }
});

// Update playlist
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { name, description } = req.body;

    const result = await pool.query(
      `UPDATE playlists
       SET name = $1, description = $2
       WHERE playlist_id = $3 AND user_id = $4
       RETURNING *`,
      [name, description, req.params.id, req.user.id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Could not update playlist", error: error.message });
  }
});

// Delete playlist
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM playlists WHERE playlist_id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );

    res.json({ message: "Playlist deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete playlist", error: error.message });
  }
});

// Add song to playlist
router.post("/:id/songs", authMiddleware, async (req, res) => {
  try {
    const { song_id } = req.body;

    const result = await pool.query(
      `INSERT INTO playlist_songs (playlist_id, song_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING
       RETURNING *`,
      [req.params.id, song_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Could not add song", error: error.message });
  }
});

// Remove song from playlist
router.delete("/:id/songs/:songId", authMiddleware, async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2",
      [req.params.id, req.params.songId]
    );

    res.json({ message: "Song removed from playlist" });
  } catch (error) {
    res.status(500).json({ message: "Could not remove song", error: error.message });
  }
});

module.exports = router;