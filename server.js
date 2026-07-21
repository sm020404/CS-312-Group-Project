
import express from "express";
import session from "express-session";
import cors from "cors";
import dotenv from "dotenv";
import db from "./db.js";

dotenv.config();

const app = express();
const port = 3000;

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.get("/", (req, res) =>
{
    res.send("Backend running.");
});

//Create new user
app.post("/api/signup", async (req, res) =>
{
    //Create variables and transfer values from user input
    const name = req.body.name;
    const email = req.body.email;
    const userId = req.body.user_id;
    const password = req.body.password;

    try
    {
        //Pull up all entries that match username
        const existingUser = await db.query("SELECT * FROM users WHERE user_id = $1", [userId]);

        //If any found, return a error that tells them one of the username is in use
        if (existingUser.rows.length > 0)
        {
            return res.status(400).json({error: "That user ID is already in use."});
        }

        const existingEmail = await db.query("SELECT * FROM users WHERE email = $1", [email]);
        //If any found, return a error that tells them the email is already in use
        if (existingEmail.rows.length > 0)
        {
            return res.status(400).json({error: "That email is already in use."});
        }
        
        //Create new user in database.
        await db.query(`INSERT INTO users (user_id, name, email, password) VALUES ($1, $2, $3, $4)`, [userId, name, email, password]);

        res.json({success: true, message: "Account created successfully."});
    } catch (error)
    {
        console.log(error);
        res.status(500).json({ error: "Database error. User creation failed." });
    }
});

//Sign in
app.post("/api/signin", async (req, res) =>
{
    const userId = req.body.user_id;
    const password = req.body.password;

    try
    {
        //Find log in and password from database
        const result = await db.query(
            "SELECT * FROM users WHERE user_id = $1 AND password = $2", [userId, password]);

        //Check if no account matching was found
        if (result.rows.length === 0)
        {
            return res.status(401).json({error: "Incorrect user ID or password."});
        }

        //Create session so user stays logged in
        req.session.user = result.rows[0];
        res.json({success: true, user: req.session.user});
    } catch (error)
    {
        console.log(error);
        res.status(500).json({ error: "Database error. Failed to sign in" });
    }
});

app.get("/api/current-user", (req, res) => 
{
    res.json({user: req.session.user || null});
});
//Log out
app.post("/api/logout", (req, res) =>
{
    //Destroy session to log out user
    req.session.destroy(() =>
    {
        res.json({ success: true });
    });
});

//Get all songs
app.get("/api/songs", async (req, res) =>
{
    try
    {
        const result = await db.query(`SELECT songs.*, artists.name AS artist_name, albums.title AS album_title FROM songs JOIN artists ON songs.artist_id = artists.artist_id LEFT JOIN albums ON songs.album_id = albums.album_id ORDER BY songs.title`);
        res.json(result.rows);
    } catch (error)
    {
        console.log(error);
        res.status(500).json({ error: "Database error." });
    }
});

//Add new song to database
app.post("/api/songs", async (req, res) =>
{
    const title = req.body.title;
    const artistName = req.body.artist_name;
    const albumId = req.body.album_id || null;
    const genre = req.body.genre;
    const mood = req.body.mood;
    const durationSeconds = req.body.duration_seconds;
    const releaseYear = req.body.release_year;
    const audioUrl = req.body.audio_url;
    const albumCoverUrl = req.body.album_cover_url;


    //check if the artist exists
    let artistResult = await db.query(
        "SELECT * FROM artists WHERE name = $1",
        [artistName]
    );

    let artistId;

    // If artist does not exist, create in DB
    if (artistResult.rows.length === 0)
    {
        artistResult = await db.query("INSERT INTO artists (name) VALUES ($1) RETURNING *", [artistName]);
    }

    // Get the artist_id
    artistId = artistResult.rows[0].artist_id;

    //add the song to dadabase using artist_id
    const songResult = await db.query( `INSERT INTO songs (title, artist_id, album_id, genre, mood, duration_seconds, release_year, audio_url, album_cover_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`, [title, artistId, albumId, genre, mood, durationSeconds, releaseYear, audioUrl, albumCoverUrl]);

    res.json({success: true, song: songResult.rows[0], artist: artistResult.rows[0]});
});

//Edit song details
app.put("/api/songs/:id", async (req, res) =>
{
    //Get target ID
    const songId = Number(req.params.id);
    //All others same as before
    const title = req.body.title;
    const genre = req.body.genre;
    const mood = req.body.mood;
    const durationSeconds = req.body.duration_seconds;
    const releaseYear = req.body.release_year;
    const audioUrl = req.body.audio_url;
    const albumCoverUrl = req.body.album_cover_url;

    //Update details
    try
    {
        const result = await db.query(`UPDATE songs SET title = $1, genre = $2, mood = $3, duration_seconds = $4, release_year = $5, audio_url = $6, album_cover_url = $7 WHERE song_id = $8 RETURNING *`, [title, genre, mood, durationSeconds, releaseYear, audioUrl, albumCoverUrl, songId]);
        res.json({success: true, song: result.rows[0]});
    } catch (error)
    {
        console.log(error);
        res.status(500).json({ error: "Database error." });
    }
});

//Delete song
app.delete("/api/songs/:id", async (req, res) =>
{
    //Get song ID
    const songId = Number(req.params.id);
    
    try
    {
        //Delete song from database
        await db.query("DELETE FROM songs WHERE song_id = $1", [songId]);
        res.json({ success: true });
    } catch (error)
    {
        console.log(error);
        res.status(500).json({ error: "Database error. Failed to delete song." });
    }
});

//Add to history
app.post("/api/history", async (req, res) =>
{
    //Throw error if not logged in
    if (!req.session.user)
    {
        return res.status(401).json({ error: "You must be signed in." });
    }
    
    //Get song ID and how long listened.
    const songId = req.body.song_id;
    const secondsListened = req.body.seconds_listened || 0;
    //Add to history database.
    try
    {
        await db.query(`INSERT INTO listening_history (user_id, song_id, seconds_listened) VALUES ($1, $2, $3)`, [req.session.user.user_id, songId, secondsListened]);
        res.json({ success: true });
    } catch (error)
    {
        console.log(error);
        res.status(500).json({ error: "Database error. Failed to write to listening history" });
    }
});

//Get History
app.get("/api/history", async (req, res) =>
{
    //Throw error if not logged in
    if (!req.session.user)
    {
        return res.status(401).json({ error: "You must be signed in." });
    }
    // 
    try
    {
        const result = await db.query(`SELECT listening_history.*, songs.title, artists.name AS artist_name FROM listening_history JOIN songs ON listening_history.song_id = songs.song_id JOIN artists ON songs.artist_id = artists.artist_id WHERE listening_history.user_id = $1 ORDER BY listening_history.listened_at DESC`, [req.session.user.user_id]);
        res.json(result.rows);
    } catch (error)
    {
        console.log(error);
        res.status(500).json({ error: "Database error." });
    }
});

//

//Set up on port
app.listen(port, () =>
{
    console.log(`Running on port ${port}`);
});