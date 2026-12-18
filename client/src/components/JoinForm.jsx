import { useState } from "react";
import { socket } from "../socket";

export default function JoinForm({ onJoined }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const join = () => {
    setBusy(true);
    socket.emit("join", value, (res) => {
      setBusy(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onJoined(res.name);
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (socket.connected) {
      join();
      return;
    }
    // Connect first, then join once the connection is open.
    setBusy(true);
    socket.once("connect", join);
    socket.once("connect_error", () => {
      setBusy(false);
      setError("Cannot reach the server. Check that it is running.");
    });
    socket.connect();
  };

  return (
    <section className="join">
      <form className="join-card" onSubmit={handleSubmit} autoComplete="off">
        <h1>Join the chat</h1>
        <label htmlFor="name">Your name</label>
        <input
          id="name"
          type="text"
          maxLength={20}
          required
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <p className="error" role="alert">
          {error}
        </p>
        <button type="submit" disabled={busy}>
          {busy ? "Joining..." : "Join"}
        </button>
      </form>
    </section>
  );
}
