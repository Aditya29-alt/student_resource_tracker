# 🚀 Quick Setup Guide

## Prerequisites

1. **Node.js** (v14+) - [Download](https://nodejs.org/)
2. **MongoDB** - Choose one:
   - **Local MongoDB** - [Download](https://www.mongodb.com/try/download/community)
   - **MongoDB Atlas** (Cloud - Recommended) - [Sign up free](https://www.mongodb.com/cloud/atlas)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file in the root directory:

**For Local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/resource_tracker
JWT_SECRET=your-super-secret-jwt-key-change-this
PORT=3000
```

**For MongoDB Atlas:**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string
4. Replace `<password>` with your database password
```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/resource_tracker?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this
PORT=3000
```

### 3. Start MongoDB (Local Only)

**Windows:**
```bash
# If MongoDB is installed as a service, it should start automatically
# Or run:
mongod
```

**Mac:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

### 4. Run the Application

```bash
# Development mode (auto-reload on changes)
npm run dev

# Or production mode
npm start
```

### 5. Open in Browser

Go to: `http://localhost:3000`

## First Steps

1. **Sign Up** - Create a new account
2. **Login** - Use your credentials
3. **Upload** - Click "Upload Resource" to add your first resource
4. **Explore** - Browse, search, and download resources

## Troubleshooting

### "Cannot connect to MongoDB"
- Make sure MongoDB is running (if using local)
- Check your `MONGODB_URI` in `.env`
- For Atlas: Check IP whitelist and credentials

### "Port already in use"
- Change `PORT` in `.env` to a different number (e.g., 3001)
- Or stop the process using port 3000

### "Module not found"
- Run `npm install` again
- Delete `node_modules` and `package-lock.json`, then run `npm install`

### File upload fails
- Check file size (max 50MB)
- Check file type (PDF, DOC, DOCX, TXT, JPG, PNG, ZIP, RAR)
- Make sure `backend/uploads` folder exists

## Need Help?

Check the main [README.md](README.md) for detailed documentation.

