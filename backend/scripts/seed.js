const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Team = require('../models/Team');
const Player = require('../models/Player');
const Bid = require('../models/Bid');
const AuctionHistory = require('../models/AuctionHistory');

// Load env variables
dotenv.config({ path: './.env' });

const teamsData = [
  { name: 'Mumbai Indians', code: 'MI', remainingPurse: 120.0, playersPurchased: 0, primaryColor: '#004B87', secondaryColor: '#D4AF37' },
  { name: 'Chennai Super Kings', code: 'CSK', remainingPurse: 120.0, playersPurchased: 0, primaryColor: '#FDF009', secondaryColor: '#005EA6' },
  { name: 'Royal Challengers Bengaluru', code: 'RCB', remainingPurse: 120.0, playersPurchased: 0, primaryColor: '#2B2A29', secondaryColor: '#C09338' },
  { name: 'Kolkata Knight Riders', code: 'KKR', remainingPurse: 120.0, playersPurchased: 0, primaryColor: '#3A225D', secondaryColor: '#F2AA4C' },
  { name: 'Rajasthan Royals', code: 'RR', remainingPurse: 120.0, playersPurchased: 0, primaryColor: '#EA1B85', secondaryColor: '#254AA5' },
  { name: 'Sunrisers Hyderabad', code: 'SRH', remainingPurse: 120.0, playersPurchased: 0, primaryColor: '#FF8225', secondaryColor: '#1C1C1C' },
  { name: 'Delhi Capitals', code: 'DC', remainingPurse: 120.0, playersPurchased: 0, primaryColor: '#17479E', secondaryColor: '#D71A21' },
  { name: 'Punjab Kings', code: 'PBKS', remainingPurse: 120.0, playersPurchased: 0, primaryColor: '#DD1F26', secondaryColor: '#D1D5DB' },
  { name: 'Lucknow Super Giants', code: 'LSG', remainingPurse: 120.0, playersPurchased: 0, primaryColor: '#005A9C', secondaryColor: '#FF6600' },
  { name: 'Gujarat Titans', code: 'GT', remainingPurse: 120.0, playersPurchased: 0, primaryColor: '#1B254B', secondaryColor: '#C5A059' }
];

const playersData = [
  // Wicketkeepers
  { name: 'MS Dhoni', role: 'Wicketkeeper', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Rishabh Pant', role: 'Wicketkeeper', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Heinrich Klaasen', role: 'Wicketkeeper', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Jos Buttler', role: 'Wicketkeeper', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Quinton de Kock', role: 'Wicketkeeper', nationality: 'Overseas', basePrice: 1.50 },
  { name: 'Sanju Samson', role: 'Wicketkeeper', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Ishan Kishan', role: 'Wicketkeeper', nationality: 'Indian', basePrice: 1.50 },
  { name: 'Nicholas Pooran', role: 'Wicketkeeper', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Phil Salt', role: 'Wicketkeeper', nationality: 'Overseas', basePrice: 1.50 },
  { name: 'Jitesh Sharma', role: 'Wicketkeeper', nationality: 'Indian', basePrice: 0.50 },

  // Batsmen
  { name: 'Virat Kohli', role: 'Batsman', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Rohit Sharma', role: 'Batsman', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Shubman Gill', role: 'Batsman', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Travis Head', role: 'Batsman', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Suryakumar Yadav', role: 'Batsman', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Yashasvi Jaiswal', role: 'Batsman', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Rinku Singh', role: 'Batsman', nationality: 'Indian', basePrice: 1.00 },
  { name: 'David Warner', role: 'Batsman', nationality: 'Overseas', basePrice: 1.50 },
  { name: 'Kane Williamson', role: 'Batsman', nationality: 'Overseas', basePrice: 1.50 },
  { name: 'Ruturaj Gaikwad', role: 'Batsman', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Shreyas Iyer', role: 'Batsman', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Tristan Stubbs', role: 'Batsman', nationality: 'Overseas', basePrice: 0.75 },
  { name: 'Faf du Plessis', role: 'Batsman', nationality: 'Overseas', basePrice: 1.50 },
  { name: 'Sai Sudharsan', role: 'Batsman', nationality: 'Indian', basePrice: 0.50 },

  // All-Rounders
  { name: 'Hardik Pandya', role: 'All-Rounder', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Ravindra Jadeja', role: 'All-Rounder', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Glenn Maxwell', role: 'All-Rounder', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Andre Russell', role: 'All-Rounder', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Sunil Narine', role: 'All-Rounder', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Rashid Khan', role: 'All-Rounder', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Axar Patel', role: 'All-Rounder', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Liam Livingstone', role: 'All-Rounder', nationality: 'Overseas', basePrice: 1.50 },
  { name: 'Sam Curran', role: 'All-Rounder', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Cameron Green', role: 'All-Rounder', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Riyan Parag', role: 'All-Rounder', nationality: 'Indian', basePrice: 1.00 },
  { name: 'Marcus Stoinis', role: 'All-Rounder', nationality: 'Overseas', basePrice: 1.50 },
  { name: 'Shivam Dube', role: 'All-Rounder', nationality: 'Indian', basePrice: 1.50 },
  { name: 'Nitish Kumar Reddy', role: 'All-Rounder', nationality: 'Indian', basePrice: 0.50 },

  // Bowlers
  { name: 'Jasprit Bumrah', role: 'Bowler', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Mitchell Starc', role: 'Bowler', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Pat Cummins', role: 'Bowler', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Kuldeep Yadav', role: 'Bowler', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Yuzvendra Chahal', role: 'Bowler', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Mohammed Siraj', role: 'Bowler', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Arshdeep Singh', role: 'Bowler', nationality: 'Indian', basePrice: 2.00 },
  { name: 'Matheesha Pathirana', role: 'Bowler', nationality: 'Overseas', basePrice: 1.00 },
  { name: 'Trent Boult', role: 'Bowler', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Harshal Patel', role: 'Bowler', nationality: 'Indian', basePrice: 1.50 },
  { name: 'Kagiso Rabada', role: 'Bowler', nationality: 'Overseas', basePrice: 2.00 },
  { name: 'Varun Chakaravarthy', role: 'Bowler', nationality: 'Indian', basePrice: 1.00 },
  { name: 'Ravi Bishnoi', role: 'Bowler', nationality: 'Indian', basePrice: 1.00 },
  { name: 'Sandip Sharma', role: 'Bowler', nationality: 'Indian', basePrice: 0.50 },
  { name: 'T Natarajan', role: 'Bowler', nationality: 'Indian', basePrice: 0.75 }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ipl_auction';
    console.log('Connecting to database for seeding...');
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    // Clear old data
    console.log('Clearing existing collections...');
    await Team.deleteMany({});
    await Player.deleteMany({});
    await Bid.deleteMany({});
    await AuctionHistory.deleteMany({});
    console.log('Collections cleared.');

    // Seed Teams
    console.log(`Seeding ${teamsData.length} teams...`);
    await Team.insertMany(teamsData);
    console.log('Teams seeded successfully.');

    // Seed Players
    console.log(`Seeding ${playersData.length} players...`);
    await Player.insertMany(playersData);
    console.log('Players seeded successfully.');

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
