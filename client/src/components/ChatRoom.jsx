import { useEffect, useRef, useState } from "react";
import { socket } from "../socket";

const formatTime = (ms) =>
  new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function ChatRoom({ name }) {
  const [items, setItems] = useState([]); // messages and notices, in order
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [text, setText] = useState("");
  const listRef = useRef(null);
  const typingTimer = useRef(null);

  useEffect(() => {
    const onMessage = (msg) =>
      setItems((prev) => [...prev, { type: "message", ...msg }]);
    const onNotice = (notice) =>
      setItems((prev) => [
        ...prev,
        { type: "notice", id: `n-${Date.now()}-${Math.random()}`, text: notice },
      ]);
    const onUsers = (names) => setUsers(names);
    const onTyping = ({ user, isTyping }) =>
      setTypingUsers((prev) => {
        const without = prev.filter((u) => u !== user);
        return isTyping ? [...without, user] : without;
      });

    socket.on("chat message", onMessage);
    socket.on("notice", onNotice);
    socket.on("users", onUsers);
    socket.on("typing", onTyping);

    return () => {
      socket.off("chat message", onMessage);
      socket.off("notice", onNotice);
      socket.off("users", onUsers);
      socket.off("typing", onTyping);
    };
  }, []);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items]);

  const handleChange = (e) => {
    setText(e.target.value);
    socket.emit("typing", true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit("typing", false), 1500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    socket.emit("chat message", trimmed);
    socket.emit("typing", false);
    setText("");
  };

  const typingLabel =
    typingUsers.length === 0
      ? ""
      : typingUsers.length === 1
        ? `${typingUsers[0]} is typing...`
        : "Several people are typing...";

  return (
    <section className="chat">
      <aside className="sidebar">
        <h2>Online ({users.length})</h2>
        <ul>
          {users.map((u) => (
            <li key={u}>{u === name ? `${u} (you)` : u}</li>
          ))}
        </ul>
      </aside>

      <main className="main">
        <ul className="messages" ref={listRef} aria-live="polite">
          {items.map((item) =>
            item.type === "notice" ? (
              <li key={item.id} className="notice">
                {item.text}
              </li>
            ) : (
              <li
                key={item.id}
                className={"message" + (item.user === name ? " mine" : "")}
              >
                <span className="meta">
                  {item.user === name ? "You" : item.user}, {formatTime(item.time)}
                </span>
                <span className="body">{item.text}</span>
              </li>
            )
          )}
        </ul>

        <p className="typing">{typingLabel}</p>

        <form className="message-form" onSubmit={handleSubmit} autoComplete="off">
          <input
            type="text"
            maxLength={500}
            placeholder="Write a message"
            required
            autoFocus
            value={text}
            onChange={handleChange}
          />
          <button type="submit">Send</button>
        </form>
      </main>
    </section>
  );
}
