import { Routes, Route, Link } from "react-router-dom";
import LoginSignup from "./pages/LoginSignup";
import Home from "./pages/Home";
import Playlists from "./pages/Playlists";
import Profile from "./pages/Profile";

function App() {
  return (
    <div>
      <nav className="navbar">
        <h2>Music Streaming App</h2>

        <div>
          <Link to="/">Login</Link>
          <Link to="/home">Home</Link>
          <Link to="/playlists">Playlists</Link>
          <Link to="/profile">Profile</Link>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<LoginSignup />} />
        <Route path="/home" element={<Home />} />
        <Route path="/playlists" element={<Playlists />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </div>
  );
}

export default App;