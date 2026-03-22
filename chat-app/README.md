# 💬 Real-Time Chat Application
Built with Node.js, Express, Socket.io, and MongoDB

## 📁 Project Structure
```
chat-app/
├── models/
│   └── Message.js       # MongoDB message schema
├── public/
│   └── index.html       # Frontend (HTML + CSS + JS)
├── .env                 # Environment variables
├── package.json         # Dependencies
├── server.js            # Main server file
└── README.md
```

## 🚀 How to Run

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup MongoDB
Make sure MongoDB is running locally, or replace `MONGO_URI` in `.env` with your MongoDB Atlas connection string:
```
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/chatapp
```

### 3. Start the Server
```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

### 4. Open in Browser
```
http://localhost:3000
```

## ✨ Features
- Real-time messaging with Socket.io
- Multiple chat rooms (General, Tech, Random)
- Chat history stored in MongoDB
- Online users list
- Typing indicators
- System messages (join/leave notifications)
- Responsive dark-themed UI

## 🛠 Tech Stack
| Layer     | Technology                  |
|-----------|-----------------------------|
| Front-End | HTML5, CSS3, JavaScript     |
| Back-End  | Node.js, Express.js         |
| Real-Time | Socket.io                   |
| Database  | MongoDB, Mongoose           |
