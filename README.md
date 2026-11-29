# 🏡 WanderLust – Travel & Stay Booking Platform

**WanderLust** is a full-stack web application inspired by Airbnb that allows users to explore travel accommodations, create listings, and share their reviews.

🌐 **Live Website:** https://wanderlust-hb84.onrender.com

## ✨ Features

- User Registration and Login
- Secure Authentication using Passport.js
- Explore All Property Listings
- Create, Edit and Delete Listings
- Upload and Store Images using Cloudinary
- Add and Delete Reviews
- Mapbox Integration for Location and Maps
- MongoDB Atlas Database
- Flash Messages and Session Management
- Responsive User Interface

## 🛠️ Tech Stack

**Frontend:**
- HTML5
- CSS3
- JavaScript
- Bootstrap
- EJS

**Backend:**
- Node.js
- Express.js

**Database:**
- MongoDB
- Mongoose
- MongoDB Atlas

**Authentication:**
- Passport.js
- Express-session

**Cloud & APIs:**
- Cloudinary
- Mapbox

**Deployment:**
- Render
- GitHub

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/swayam6754/WanderLust.git
```

### 2. Navigate to Project Folder

```bash
cd WanderLust
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and add:

```env
ATLASDB_URL=your_mongodb_atlas_url
SESSION_SECRET=your_session_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
MAP_TOKEN=your_mapbox_token
```

Replace the placeholder values with your own credentials.

### 5. Run the Application

```bash
node app.js
```

Open your browser:

```text
http://localhost:8080
```

## 📂 Project Structure

```text
WanderLust/
│
├── controllers/
├── models/
├── routes/
├── views/
├── public/
├── utils/
├── init/
├── app.js
├── cloudConfig.js
├── middleware.js
├── schema.js
├── package.json
└── .gitignore
```

## 🎯 Project Objective

The objective of WanderLust is to develop a full-stack accommodation listing platform while learning practical web development concepts such as RESTful APIs, CRUD operations, authentication, database management, cloud image storage, and deployment.

## 👨‍💻 Developer

**Swayam Vishwakarma**

- GitHub: https://github.com/swayam6754
- Project: WanderLust

---

⭐ If you like this project, consider giving it a star!
## 📸 Project Screenshots

![WanderLust Home Page](Screenshot%202026-11-29%20161610.png)

