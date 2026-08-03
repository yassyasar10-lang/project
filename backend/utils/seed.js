const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Notification = require('../models/Notification');

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedData = async (shouldExit = true) => {
  try {
    if (mongoose.connection.readyState === 0) {
      const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lost_and_found_db';
      console.log(`Connecting to MongoDB at: ${uri}...`);
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4000,
      });
      console.log('Connected to MongoDB for Seeding...');
    }

    // Clear existing data
    await User.deleteMany();
    await Item.deleteMany();
    await Claim.deleteMany();
    await Notification.deleteMany();

    console.log('Cleared old database records.');

    // 1. Create Users
    const adminUser = await User.create({
      name: 'Admin Moderator',
      email: 'admin@lostfound.com',
      password: 'password123',
      role: 'admin',
      karmaPoints: 150,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      badges: [{ title: 'Master Curator', description: 'Platform Administrator', icon: '🛡️' }],
    });

    const user1 = await User.create({
      name: 'Alex Johnson',
      email: 'alex@example.com',
      password: 'password123',
      role: 'user',
      karmaPoints: 85,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      badges: [{ title: 'Good Samaritan', description: 'Returned 2 items', icon: '⭐' }],
    });

    const user2 = await User.create({
      name: 'Sophia Martinez',
      email: 'sophia@example.com',
      password: 'password123',
      role: 'user',
      karmaPoints: 45,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      badges: [{ title: 'Hawk Eye', description: 'Reported 3 found items', icon: '🔍' }],
    });

    console.log('Created Seed Users.');

    // 2. Create Lost & Found Items
    const itemsData = [
      {
        title: 'Apple MacBook Pro 14" M2 (Space Gray)',
        category: 'Electronics',
        type: 'lost',
        description: 'Lost my MacBook Pro inside a black leather sleeve at Central Park Library around 3:00 PM. Has custom sticker "Code or Die" on top lid.',
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80'],
        location: { address: 'Central Park Library, Main Reading Room', lat: 40.7829, lng: -73.9654, city: 'New York' },
        dateLostFound: new Date(Date.now() - 2 * 24 * 3600 * 1000),
        status: 'reported',
        reportedBy: user1._id,
        tags: ['macbook', 'laptop', 'apple', 'black sleeve'],
        qrCode: 'LF-MACBOOK-101',
      },
      {
        title: 'Found MacBook Pro Laptop (Space Gray)',
        category: 'Electronics',
        type: 'found',
        description: 'Found a space gray Apple laptop in a sleeve left on a bench near Central Park East side entrance. Currently kept safely with library security desk.',
        images: ['https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80'],
        location: { address: 'Central Park East Entrance', lat: 40.7815, lng: -73.966, city: 'New York' },
        dateLostFound: new Date(Date.now() - 1 * 24 * 3600 * 1000),
        status: 'reported',
        reportedBy: user2._id,
        tags: ['macbook', 'laptop', 'apple', 'security desk'],
        qrCode: 'LF-MACBOOK-102',
      },
      {
        title: 'Brown Leather Fossil Wallet with ID Cards',
        category: 'Wallets',
        type: 'lost',
        description: 'Lost wallet containing driver license, student ID, and blue credit card. Last seen at Metro Station Line 4.',
        images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80'],
        location: { address: '42nd St Metro Station', lat: 40.7527, lng: -73.9772, city: 'New York' },
        dateLostFound: new Date(Date.now() - 3 * 24 * 3600 * 1000),
        status: 'reported',
        reportedBy: user1._id,
        tags: ['wallet', 'leather', 'fossil', 'id card'],
        qrCode: 'LF-WALLET-201',
      },
      {
        title: 'Silver Sony WH-1000XM4 Headphones',
        category: 'Electronics',
        type: 'found',
        description: 'Found silver Sony noise-canceling headphones inside Starbucks table on 5th Avenue.',
        images: ['https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80'],
        location: { address: '5th Ave Starbucks', lat: 40.7614, lng: -73.9776, city: 'New York' },
        dateLostFound: new Date(Date.now() - 4 * 24 * 3600 * 1000),
        status: 'reported',
        reportedBy: user2._id,
        tags: ['sony', 'headphones', 'silver'],
        qrCode: 'LF-SONY-301',
      },
      {
        title: 'Toyota Car Key Ring with Leather Fob',
        category: 'Keys',
        type: 'lost',
        description: 'Lost set of keys with Toyota electronic fob and a small brass bottle opener keychain.',
        images: ['https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80'],
        location: { address: 'Times Square Plaza', lat: 40.758, lng: -73.9855, city: 'New York' },
        dateLostFound: new Date(Date.now() - 1 * 24 * 3600 * 1000),
        status: 'reported',
        reportedBy: adminUser._id,
        tags: ['keys', 'toyota', 'fob'],
        qrCode: 'LF-KEYS-401',
      },
    ];

    const createdItems = await Item.insertMany(itemsData);
    console.log(`Created ${createdItems.length} Seed Items.`);

    // 3. Create Sample Claim
    await Claim.create({
      item: createdItems[1]._id,
      claimant: user1._id,
      proofDescription: 'I can confirm the laptop has a sticker saying "Code or Die" on top and serial number ending in 8923.',
      status: 'pending',
    });

    // 4. Create Sample Notifications
    await Notification.create([
      {
        user: user1._id,
        sender: user2._id,
        type: 'match_found',
        title: '⚡ Potential Item Match Discovered!',
        message: 'A found item "Found MacBook Pro Laptop" matches your report!',
        relatedItem: createdItems[1]._id,
      },
      {
        user: adminUser._id,
        sender: user1._id,
        type: 'system',
        title: '🌟 Welcome to Lost & Found System',
        message: 'Platform moderation dashboard is ready for inspection.',
      },
    ]);

    console.log('Database Seeding Completed Successfully!');
    if (shouldExit) process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding Error: Failed to connect to MongoDB.');
    console.error(`Reason: ${error.message}\n`);
    console.log('💡 How to resolve this:');
    console.log('1. Ensure your local MongoDB Service is running (run: net start MongoDB in an Administrator terminal).');
    console.log('2. Or verify your MONGODB_URI in backend/.env is correct.');
    console.log('3. Alternatively, simply run "npm run dev" or "npm start" in the backend folder.');
    console.log('   The application will automatically detect that MongoDB is offline and fall back to an');
    console.log('   in-memory database (mongodb-memory-server) and seed it automatically for your session!\n');
    
    if (shouldExit) process.exit(1);
    throw error;
  }
};

if (require.main === module) {
  seedData(true);
}

module.exports = seedData;
