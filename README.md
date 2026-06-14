# Namrata AI — Personal Chat Assistant

A sleek, full-stack AI chatbot that responds in Namrata's style. Built with Node.js, Express, MongoDB, and the Gemini API.

![Dark Mode Chat Interface]

## Tech Stack

| Layer     | Technology                  |
|-----------|-----------------------------|
| Frontend  | HTML, CSS, JavaScript       |
| Backend   | Node.js + Express.js        |
| Database  | MongoDB Atlas + Mongoose    |
| AI        | Google Gemini 2.0 Flash API |

## Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB Atlas](https://www.mongodb.com/atlas) account (or local MongoDB)
- [Gemini API Key](https://aistudio.google.com/apikey) from Google AI Studio

### 1. Clone & Install

```bash
cd "chat bot/server"
npm install
```

### 2. Configure Environment

Copy the example env file and fill in your credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/<db>
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3000
```

### 3. Run

```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

### 4. Open

Navigate to [http://localhost:3000](http://localhost:3000)

## API Endpoints

| Method   | Endpoint                        | Description                |
|----------|---------------------------------|----------------------------|
| `POST`   | `/api/chat/message`             | Send message, get AI reply |
| `GET`    | `/api/chat/conversations`       | List all conversations     |
| `POST`   | `/api/chat/conversations`       | Create new conversation    |
| `GET`    | `/api/chat/conversations/:id`   | Get full conversation      |
| `DELETE` | `/api/chat/conversations/:id`   | Delete a conversation      |

## Project Structure

```
chat bot/
├── server/
│   ├── config/db.js           # MongoDB connection
│   ├── models/Conversation.js # Mongoose schema
│   ├── routes/chat.js         # API routes
│   ├── services/gemini.js     # Gemini API + persona
│   ├── server.js              # Express entry point
│   ├── .env                   # Secrets (gitignored)
│   └── .env.example           # Template
├── client/
│   ├── index.html             # Main page
│   ├── css/styles.css         # Design system
│   └── js/app.js              # Frontend logic
├── .gitignore
└── README.md
```

## Features

- 🌙 Dark mode UI inspired by modern chat interfaces
- 💬 Real-time AI responses via Gemini API
- 📂 Persistent chat history with MongoDB
- 📱 Fully responsive — works on mobile
- 🔒 API key never exposed to the client
- ⚡ Typing indicator and smooth animations
- 🗂️ Conversation sidebar with create/delete

## Security

- All API keys and secrets are in `.env` (gitignored)
- Gemini API calls happen server-side only
- Input is validated and trimmed before processing
- No secrets are exposed in the frontend

## License

Private project — not for redistribution.
