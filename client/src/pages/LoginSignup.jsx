import { useState } from "react";
import { useNavigate } from "react-router-dom";

function LoginSignup() {
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({
    user_id: "",
    password: "",
  });

  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    user_id: "",
    password: "",
  });

  // Handles user signin
  async function handleSignin(e) {
    e.preventDefault();

    const response = await fetch("http://localhost:5000/api/auth/signin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(loginData),
    });

    const data = await response.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/home");
    } else {
      alert(data.message);
    }
  }

  // Handles user signup
  async function handleSignup(e) {
    e.preventDefault();

    const response = await fetch("http://localhost:5000/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(signupData),
    });

    const data = await response.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/home");
    } else {
      alert(data.message);
    }
  }

  return (
    <main className="page">
      <h1>Music Streaming App</h1>
      <p className="auth-tagline">Listen. Discover. Enjoy.</p>

      <div className="two-column">
        <form onSubmit={handleSignin} className="card">
          <h2>Login</h2>

          <label>User ID</label>
          <input
            type="text"
            value={loginData.user_id}
            onChange={(e) =>
              setLoginData({ ...loginData, user_id: e.target.value })
            }
          />

          <label>Password</label>
          <input
            type="password"
            value={loginData.password}
            onChange={(e) =>
              setLoginData({ ...loginData, password: e.target.value })
            }
          />

          <button type="submit">Sign In</button>
        </form>

        <form onSubmit={handleSignup} className="card">
          <h2>Sign Up</h2>

          <label>Name</label>
          <input
            type="text"
            value={signupData.name}
            onChange={(e) =>
              setSignupData({ ...signupData, name: e.target.value })
            }
          />

          <label>Email</label>
          <input
            type="email"
            value={signupData.email}
            onChange={(e) =>
              setSignupData({ ...signupData, email: e.target.value })
            }
          />

          <label>User ID</label>
          <input
            type="text"
            value={signupData.user_id}
            onChange={(e) =>
              setSignupData({ ...signupData, user_id: e.target.value })
            }
          />

          <label>Password</label>
          <input
            type="password"
            value={signupData.password}
            onChange={(e) =>
              setSignupData({ ...signupData, password: e.target.value })
            }
          />

          <button type="submit">Create Account</button>
        </form>
      </div>
    </main>
  );
}

export default LoginSignup;