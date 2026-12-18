import { useEffect, useRef, useState } from "react";
import { socket } from "./socket";
import JoinForm from "./components/JoinForm.jsx";
import ChatRoom from "./components/ChatRoom.jsx";

export default function App() {
  const [name, setName] = useState("");
  const nameRef = useRef("");

  useEffect(() => {
    // If the connection drops and comes back, join again with the same name.
    const handleReconnect = () => {
      if (nameRef.current) socket.emit("join", nameRef.current, () => {});
    };
    socket.io.on("reconnect", handleReconnect);
    return () => {
      socket.io.off("reconnect", handleReconnect);
      socket.disconnect();
    };
  }, []);

  const handleJoined = (joinedName) => {
    nameRef.current = joinedName;
    setName(joinedName);
  };

  return name ? <ChatRoom name={name} /> : <JoinForm onJoined={handleJoined} />;
}
