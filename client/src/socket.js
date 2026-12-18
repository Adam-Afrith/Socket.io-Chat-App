import { io } from "socket.io-client";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3001";

// One shared connection for the whole app. It connects when a user joins.
export const socket = io(SERVER_URL, { autoConnect: false });
