# MongoDB Setup Guide

This guide will help you set up MongoDB for your grocery app. You have two options: local MongoDB or MongoDB Atlas (cloud).

## Option 1: Local MongoDB (Recommended for Development)

### Step 1: Install MongoDB

**macOS (using Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
```

**Windows:**
1. Download from https://www.mongodb.com/try/download/community
2. Run the installer
3. Choose "Complete" installation

**Linux (Ubuntu):**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu $(lsb_release -cs)/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
```

### Step 2: Start MongoDB

**macOS:**
```bash
brew services start mongodb-community@7.0
```

**Windows:**
MongoDB should start automatically as a service. If not, run:
```bash
net start MongoDB
```

**Linux:**
```bash
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Step 3: Verify MongoDB is Running

```bash
mongosh
```

You should see the MongoDB shell. Type `exit` to quit.

### Step 4: Configure Your App

1. Create a `.env` file in your project root:
```bash
cp .env.example .env
```

2. The default connection string should work:
```
MONGODB_URI=mongodb://localhost:27017/grocery-app
```

## Option 2: MongoDB Atlas (Cloud - Recommended for Production)

### Step 1: Create MongoDB Atlas Account

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up for a free account

### Step 2: Create a Cluster

1. Click "Build a Database"
2. Choose "Free" tier (M0)
3. Select your preferred cloud provider and region
4. Click "Create"

### Step 3: Create a Database User

1. Go to "Database Access" in the left menu
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create a username and password (save these!)
5. Set privileges to "Atlas Admin" or "Read and write to any database"
6. Click "Add User"

### Step 4: Whitelist Your IP

1. Go to "Network Access" in the left menu
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for development)
   - Or add your specific IP for production
4. Click "Confirm"

### Step 5: Get Your Connection String

1. Go to "Database" in the left menu
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Replace `myFirstDatabase` with `grocery-app`

Example:
```
mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/grocery-app?retryWrites=true&w=majority
```

### Step 6: Configure Your App

1. Create a `.env` file in your project root
2. Add your connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/grocery-app?retryWrites=true&w=majority
```

## Update Your App Files

### Step 1: Replace server.js

Replace your current `server.js` with the new `server-mongodb.js` file (rename it to `server.js`):

```bash
# In your grocery-app folder
mv server.js server-old.js
mv server-mongodb.js server.js
```

### Step 2: Add the models.js file

Copy the `models.js` file to your project root (same level as server.js)

### Step 3: Install New Dependencies

```bash
npm install
```

This will install:
- `mongoose` - MongoDB object modeling
- `dotenv` - Environment variable management

### Step 4: Create .env file

```bash
cp .env.example .env
```

Edit `.env` and add your MongoDB connection string

### Step 5: Start Your App

```bash
npm start
```

You should see:
```
✅ Connected to MongoDB
🚀 Grocery CRUD app running on http://localhost:3000
```

## Troubleshooting

### "MongoDB connection error"

**Local MongoDB:**
- Make sure MongoDB is running: `brew services list` (macOS) or `sudo systemctl status mongod` (Linux)
- Try restarting: `brew services restart mongodb-community` (macOS)

**MongoDB Atlas:**
- Check your connection string is correct
- Make sure your IP is whitelisted
- Verify username/password are correct

### "Cannot find module 'mongoose'"

```bash
npm install
```

### Data Migration

If you want to keep your existing data from the in-memory version, you'll need to manually add it through the UI after switching to MongoDB.

## Benefits of MongoDB

✅ **Persistent Storage** - Data survives server restarts
✅ **Scalability** - Easy to scale as your app grows
✅ **Flexibility** - Easy to add new fields without migrations
✅ **Cloud Ready** - MongoDB Atlas makes deployment easy
✅ **Queries** - Advanced filtering and searching capabilities

## Next Steps

- Your data now persists in MongoDB!
- All existing features work the same way
- The frontend doesn't need any changes
- You can now deploy to production services like Render or Heroku

## MongoDB Compass (Optional GUI)

Download MongoDB Compass for a visual interface to view your data:
https://www.mongodb.com/try/download/compass

Connect using your connection string to see your grocery lists!
