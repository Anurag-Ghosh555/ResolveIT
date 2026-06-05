const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const Notification = require('../models/Notification');

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected for Seeding');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

// Sample Departments Data
const departmentsData = [
  {
    name: 'Public Works Department',
    code: 'PWD',
    description: 'Responsible for roads, bridges, and public infrastructure maintenance',
    contactInfo: {
      email: 'pwd@government.in',
      phone: '+91-11-23456789',
      address: {
        street: 'PWD Building, Sector 1',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001'
      },
      website: 'https://pwd.delhi.gov.in'
    },
    categories: ['roads', 'other']
  },
  {
    name: 'Water Supply Department',
    code: 'WATER',
    description: 'Water supply, drainage, and sewerage management',
    contactInfo: {
      email: 'water@government.in',
      phone: '+91-11-23456790',
      address: {
        street: 'Water Board Office',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110002'
      }
    },
    categories: ['water', 'sanitation']
  },
  {
    name: 'Electricity Board',
    code: 'ELEC',
    description: 'Power supply and electrical infrastructure',
    contactInfo: {
      email: 'electricity@government.in',
      phone: '+91-11-23456791',
      address: {
        street: 'Power House',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110003'
      }
    },
    categories: ['electricity']
  },
  {
    name: 'Municipal Corporation',
    code: 'MCD',
    description: 'Sanitation, waste management, and civic services',
    contactInfo: {
      email: 'mcd@government.in',
      phone: '+91-11-23456792',
      address: {
        street: 'Municipal Building',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110004'
      }
    },
    categories: ['sanitation', 'other']
  },
  {
    name: 'Police Department',
    code: 'POLICE',
    description: 'Public safety and law enforcement',
    contactInfo: {
      email: 'police@government.in',
      phone: '+91-11-26100100',
      address: {
        street: 'Police Headquarters',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110005'
      }
    },
    categories: ['safety']
  }
];

// Function to create users with proper department references
const createUsersData = (departments) => {
  const pwdDept = departments.find(d => d.code === 'PWD');
  
  return [
    {
      name: 'Admin User',
      email: 'admin@resolveit.com',
      password: 'admin123',
      role: 'admin',
      phone: '+91-9876543210',
      address: {
        street: 'Government Office Complex',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001'
      },
      isVerified: true,
      complaintsSubmitted: 0,
      complaintsResolved: 0,
      reputation: 100
    },
    {
      name: 'Rajesh Kumar',
      email: 'rajesh@email.com',
      password: 'password123',
      role: 'citizen',
      phone: '+91-9123456789',
      address: {
        street: '123 MG Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001'
      },
      isVerified: true,
      complaintsSubmitted: 3,
      complaintsResolved: 1,
      reputation: 25
    },
    {
      name: 'Priya Sharma',
      email: 'priya@email.com',
      password: 'password123',
      role: 'citizen',
      phone: '+91-9234567890',
      address: {
        street: '456 Ring Road',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110002'
      },
      isVerified: true,
      complaintsSubmitted: 2,
      complaintsResolved: 2,
      reputation: 40
    },
    {
      name: 'Amit Singh',
      email: 'amit@email.com',
      password: 'password123',
      role: 'citizen',
      phone: '+91-9345678901',
      address: {
        street: '789 Brigade Road',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560001'
      },
      isVerified: true,
      complaintsSubmitted: 4,
      complaintsResolved: 3,
      reputation: 60
    },
    {
      name: 'Sarah Johnson',
      email: 'sarah@email.com',
      password: 'password123',
      role: 'citizen',
      phone: '+91-9456789012',
      address: {
        street: '321 Park Street',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700001'
      },
      isVerified: true,
      complaintsSubmitted: 1,
      complaintsResolved: 0,
      reputation: 10
    },
    {
      name: 'Department Head - PWD',
      email: 'pwd.head@resolveit.com',
      password: 'dept123',
      role: 'department_head',
      phone: '+91-9567890123',
      address: {
        street: 'PWD Office',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110003'
      },
      isVerified: true,
      department: pwdDept._id
    }
  ];
};

// Sample Complaints Data
const complaintsData = [
  {
    title: 'Large pothole on Main Street causing traffic issues',
    description: 'There is a significant pothole near the intersection of Main Street and Oak Avenue. Multiple vehicles have reported tire damage.',
    category: 'roads',
    priority: 'high',
    location: {
      address: 'Main Street & Oak Avenue Intersection',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001'
    },
    status: 'in_progress',
    isAnonymous: false,
    contactMethod: 'email'
  },
  {
    title: 'Broken street light near school zone',
    description: 'The street light has been non-functional for over a week, creating safety concerns for students.',
    category: 'electricity',
    priority: 'high',
    location: {
      address: 'School Road Corner, Near St. Mary\'s School',
      city: 'Delhi',
      state: 'Delhi',
      pincode: '110002'
    },
    status: 'pending',
    isAnonymous: false,
    contactMethod: 'both'
  },
  {
    title: 'Water pipe leakage in residential area',
    description: 'Water leakage from the main supply pipe affecting water pressure and causing wastage.',
    category: 'water',
    priority: 'medium',
    location: {
      address: 'Green Valley Society, Block A',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560001'
    },
    status: 'resolved',
    isAnonymous: false,
    contactMethod: 'phone'
  },
  {
    title: 'Garbage collection schedule disruption',
    description: 'Garbage has not been collected for 3 days, creating hygiene concerns.',
    category: 'sanitation',
    priority: 'medium',
    location: {
      address: 'Sunset District, Sector 15',
      city: 'Delhi',
      state: 'Delhi',
      pincode: '110003'
    },
    status: 'in_progress',
    isAnonymous: false,
    contactMethod: 'email'
  },
  {
    title: 'Traffic signal malfunction at busy intersection',
    description: 'Traffic light stuck on red causing major traffic backup during rush hours.',
    category: 'roads',
    priority: 'critical',
    location: {
      address: 'Commerce Street & Business District Intersection',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400002'
    },
    status: 'pending',
    isAnonymous: false,
    contactMethod: 'both'
  }
];

// Seeding Functions
const seedDepartments = async () => {
  try {
    await Department.deleteMany({});
    const createdDepartments = await Department.insertMany(departmentsData);
    console.log(`✅ Created ${createdDepartments.length} departments`);
    return createdDepartments;
  } catch (error) {
    console.error('❌ Error seeding departments:', error);
    throw error;
  }
};

const seedUsers = async (departments) => {
  try {
    await User.deleteMany({});
    
    const usersData = createUsersData(departments);
    const users = [];
    
    for (let userData of usersData) {
      const salt = await bcrypt.genSalt(12);
      userData.password = await bcrypt.hash(userData.password, salt);
      users.push(userData);
    }
    
    const createdUsers = await User.insertMany(users);
    console.log(`✅ Created ${createdUsers.length} users`);
    return createdUsers;
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    throw error;
  }
};

// FIXED: Insert complaints one by one to avoid trackingId issues
const seedComplaints = async (users, departments) => {
  try {
    await Complaint.deleteMany({});
    
    const deptMap = {
      'roads': departments.find(d => d.code === 'PWD')?._id,
      'water': departments.find(d => d.code === 'WATER')?._id,
      'electricity': departments.find(d => d.code === 'ELEC')?._id,
      'sanitation': departments.find(d => d.code === 'MCD')?._id,
      'safety': departments.find(d => d.code === 'POLICE')?._id,
      'other': departments.find(d => d.code === 'PWD')?._id
    };

    const citizens = users.filter(u => u.role === 'citizen');
    const createdComplaints = [];
    
    // Insert complaints one by one to trigger pre-save middleware
    for (let i = 0; i < complaintsData.length; i++) {
      const complaintData = complaintsData[i];
      const randomCitizen = citizens[Math.floor(Math.random() * citizens.length)];
      
      const complaint = new Complaint({
        ...complaintData,
        reportedBy: randomCitizen._id,
        assignedTo: deptMap[complaintData.category],
        upvotes: Array.from({ length: Math.floor(Math.random() * 15) + 5 }, () => ({
          user: citizens[Math.floor(Math.random() * citizens.length)]._id,
          upvotedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
        })),
        createdAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000)
      });
      
      const savedComplaint = await complaint.save();
      createdComplaints.push(savedComplaint);
      console.log(`   ✓ Created complaint: ${savedComplaint.trackingId} - ${savedComplaint.title.substring(0, 50)}...`);
    }

    console.log(`✅ Created ${createdComplaints.length} complaints`);
    return createdComplaints;
  } catch (error) {
    console.error('❌ Error seeding complaints:', error);
    throw error;
  }
};

const seedNotifications = async (users, complaints) => {
  try {
    await Notification.deleteMany({});
    
    const notifications = [];
    
    complaints.forEach(complaint => {
      notifications.push({
        recipient: complaint.reportedBy,
        title: '✅ Complaint Submitted Successfully',
        message: `Your complaint "${complaint.title}" has been submitted with tracking ID: ${complaint.trackingId}`,
        type: 'complaint_submitted',
        priority: 'medium',
        relatedEntity: {
          entityType: 'complaint',
          entityId: complaint._id
        },
        metadata: {
          complaintId: complaint._id,
          trackingId: complaint.trackingId,
          category: complaint.category
        },
        createdAt: complaint.createdAt
      });
    });

    const createdNotifications = await Notification.insertMany(notifications);
    console.log(`✅ Created ${createdNotifications.length} notifications`);
    return createdNotifications;
  } catch (error) {
    console.error('❌ Error seeding notifications:', error);
    throw error;
  }
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding for ResolveIT...\n');
    
    await connectDB();
    
    console.log('🗑️  Clearing existing data...');
    
    // Drop the entire database to start fresh
    await mongoose.connection.db.dropDatabase();
    console.log('💥 Database dropped completely - starting fresh!');
    
    const departments = await seedDepartments();
    const users = await seedUsers(departments);
    const complaints = await seedComplaints(users, departments);
    const notifications = await seedNotifications(users, complaints);
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 Summary:');
    console.log(`   👥 Users: ${users.length}`);
    console.log(`   🏢 Departments: ${departments.length}`);
    console.log(`   📝 Complaints: ${complaints.length}`);
    console.log(`   🔔 Notifications: ${notifications.length}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🔐 Test Login Credentials:');
    console.log('   Admin: admin@resolveit.com / admin123');
    console.log('   User: rajesh@email.com / password123');
    console.log('   User: priya@email.com / password123');
    console.log('\n📋 Sample Tracking IDs:');
    complaints.forEach(c => console.log(`   ${c.trackingId} - ${c.title.substring(0, 40)}...`));
    console.log('\n🚀 Ready for Smart India Hackathon 2025!');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    mongoose.connection.close();
    console.log('\n📤 Database connection closed');
    process.exit(0);
  }
};

// Run seeding if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
