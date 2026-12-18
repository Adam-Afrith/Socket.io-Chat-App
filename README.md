# Socket.IO Chat App (React + Node.js)

A real-time group chat. The front end is built with React and Vite, and the back end is a Node.js, Express and Socket.IO server. People join with a name, see who is online, and send messages that appear instantly for everyone.

## Features

- Real-time messaging between all connected users
- Unique display names (checked on the server, not case-sensitive)
- Live "online users" list
- Join and leave notices
- "Is typing..." indicator
- Rejoins automatically with the same name if the connection drops and returns
- Message length limits and empty-message checks on the server
- Messages are rendered as plain text by React, so user input is not treated as HTML
- Responsive layout for desktop and mobile

## Tech stack

**Client:** React 18, Vite 5, socket.io-client
**Server:** Node.js 18+, Express, Socket.IO, CORS

## Getting started

You need Node.js 18 or newer. The server and the client run separately, so open two terminals.

```bash
git clone https://github.com/Adam-Afrith/socketio-chat-app.git
cd socketio-chat-app
```

**Terminal 1: server**

```bash
cd server
npm install
npm run dev
```

The server runs at `http://localhost:3001`.

**Terminal 2: client**

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in two browser tabs, join with different names, and start chatting.

### Configuration

| File                | Variable          | Default                 | Purpose                                 |
| ------------------- | ----------------- | ----------------------- | --------------------------------------- |
| `server/.env.example` | `PORT`            | `3001`                  | Port the server listens on              |
| `server/.env.example` | `CLIENT_URL`      | `http://localhost:5173` | Origin allowed by CORS                  |
| `client/.env.example` | `VITE_SERVER_URL` | `http://localhost:3001` | Where the client connects to the server |

The defaults work without any `.env` file. Copy the examples to `.env` only if you change a port or URL.

## How it works

The client opens a WebSocket connection to the server (Socket.IO falls back to polling if needed) and everything is sent as named events:

| Event          | Direction        | Purpose                                              |
| -------------- | ---------------- | ---------------------------------------------------- |
| `join`         | client to server | Choose a name. The server replies with success/error |
| `chat message` | both             | Send a message, and broadcast it to everyone         |
| `typing`       | both             | Tell others a user started or stopped typing         |
| `users`        | server to client | The current list of online users                     |
| `notice`       | server to client | Join and leave messages                              |

The server keeps a map of connected users (`socket.id` to name) in memory and cleans it up when a user disconnects. On the client, one shared socket instance (`src/socket.js`) is used by the join form and the chat room.

## Project structure

```
socketio-chat-app/
├── server/
│   ├── server.js            # Express + Socket.IO server
│   ├── package.json
│   └── .env.example
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx           # Switches between join form and chat room
        ├── socket.js         # Shared Socket.IO connection
        ├── index.css
        └── components/
            ├── JoinForm.jsx
            └── ChatRoom.jsx
```

## Possible improvements (Future)

- Chat rooms or private messages
- Save message history in a database (for example MySQL or MongoDB)
- Scale across multiple servers with the Socket.IO Redis adapter
- Add authentication instead of free-text names
- Deploy a live demo (client on Vercel or Netlify, server on Render or Railway) and link it here

## Author

Mohamed Afrid - [GitHub](https://github.com/Adam-Afrith)
