const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Department = require('./models/Department');
const Equipment = require('./models/Equipment');
const MaintenanceTeam = require('./models/MaintenanceTeam');
const MaintenanceRequest = require('./models/MaintenanceRequest');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gearguard';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Department.deleteMany({});
    await Equipment.deleteMany({});
    await MaintenanceTeam.deleteMany({});
    await MaintenanceRequest.deleteMany({});
    console.log('Cleared existing data');

    // Create Departments
    const departments = await Department.insertMany([
      { name: 'Production', description: 'Production Department' },
      { name: 'IT', description: 'Information Technology' },
      { name: 'Logistics', description: 'Logistics and Transportation' },
      { name: 'Maintenance', description: 'Maintenance Department' }
    ]);
    console.log('Created departments');

    // Create Users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@gearguard.com',
      password: 'password123',
      role: 'admin',
      department: departments[0]._id
    });

    const manager1 = await User.create({
      name: 'John Manager',
      email: 'manager@gearguard.com',
      password: 'password123',
      role: 'manager',
      department: departments[0]._id
    });

    const tech1 = await User.create({
      name: 'Mike Technician',
      email: 'tech1@gearguard.com',
      password: 'password123',
      role: 'technician',
      department: departments[3]._id
    });

    const tech2 = await User.create({
      name: 'Sarah Engineer',
      email: 'tech2@gearguard.com',
      password: 'password123',
      role: 'technician',
      department: departments[1]._id
    });

    const tech3 = await User.create({
      name: 'Tom Mechanic',
      email: 'tech3@gearguard.com',
      password: 'password123',
      role: 'technician',
      department: departments[3]._id
    });

    const employee1 = await User.create({
      name: 'Alice Employee',
      email: 'employee@gearguard.com',
      password: 'password123',
      role: 'employee',
      department: departments[0]._id
    });
    console.log('Created users');

    // Create Maintenance Teams
    const mechanicalTeam = await MaintenanceTeam.create({
      name: 'Mechanics',
      description: 'Mechanical maintenance team',
      members: [tech1._id, tech3._id]
    });

    const itTeam = await MaintenanceTeam.create({
      name: 'IT Support',
      description: 'IT support and computer maintenance',
      members: [tech2._id]
    });

    const electricalTeam = await MaintenanceTeam.create({
      name: 'Electricians',
      description: 'Electrical maintenance team',
      members: [tech1._id]
    });
    console.log('Created maintenance teams');

    // Create Equipment
    const equipment = await Equipment.insertMany([
      {
        name: 'CNC Machine 01',
        serialNumber: 'CNC-001',
        category: 'Machine',
        purchaseDate: new Date('2020-01-15'),
        warrantyExpiry: new Date('2023-01-15'),
        warrantyInfo: '3-year warranty',
        location: 'Production Floor A',
        department: departments[0]._id,
        maintenanceTeam: mechanicalTeam._id,
        defaultTechnician: tech1._id,
        status: 'active'
      },
      {
        name: 'Laptop - Alice',
        serialNumber: 'LAP-001',
        category: 'Computer',
        purchaseDate: new Date('2022-03-20'),
        warrantyExpiry: new Date('2025-03-20'),
        warrantyInfo: '3-year warranty',
        location: 'Office Building 2F',
        department: departments[0]._id,
        assignedTo: employee1._id,
        maintenanceTeam: itTeam._id,
        defaultTechnician: tech2._id,
        status: 'active'
      },
      {
        name: 'Delivery Truck 01',
        serialNumber: 'TRK-001',
        category: 'Vehicle',
        purchaseDate: new Date('2019-06-10'),
        warrantyExpiry: new Date('2022-06-10'),
        warrantyInfo: 'Warranty expired',
        location: 'Warehouse Parking',
        department: departments[2]._id,
        maintenanceTeam: mechanicalTeam._id,
        defaultTechnician: tech3._id,
        status: 'active'
      },
      {
        name: 'Printer 01',
        serialNumber: 'PRT-001',
        category: 'Other',
        purchaseDate: new Date('2021-09-05'),
        warrantyExpiry: new Date('2024-09-05'),
        warrantyInfo: '2-year warranty',
        location: 'Office Building 1F',
        department: departments[1]._id,
        maintenanceTeam: itTeam._id,
        defaultTechnician: tech2._id,
        status: 'active'
      }
    ]);
    console.log('Created equipment');

    // Create Maintenance Requests
    await MaintenanceRequest.insertMany([
      {
        subject: 'Leaking Oil',
        description: 'CNC machine is leaking oil from the hydraulic system',
        requestType: 'Corrective',
        equipment: equipment[0]._id,
        equipmentCategory: 'Machine',
        maintenanceTeam: mechanicalTeam._id,
        assignedTo: tech1._id,
        requestedBy: employee1._id,
        priority: 'High',
        stage: 'In Progress',
        hoursSpent: 2.5
      },
      {
        subject: 'Routine Maintenance Check',
        description: 'Monthly preventive maintenance checkup',
        requestType: 'Preventive',
        equipment: equipment[0]._id,
        equipmentCategory: 'Machine',
        maintenanceTeam: mechanicalTeam._id,
        assignedTo: tech1._id,
        requestedBy: manager1._id,
        scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        priority: 'Medium',
        stage: 'New'
      },
      {
        subject: 'Slow Performance',
        description: 'Laptop is running very slowly, needs optimization',
        requestType: 'Corrective',
        equipment: equipment[1]._id,
        equipmentCategory: 'Computer',
        maintenanceTeam: itTeam._id,
        assignedTo: tech2._id,
        requestedBy: employee1._id,
        priority: 'Medium',
        stage: 'Repaired',
        hoursSpent: 1,
        completedDate: new Date()
      },
      {
        subject: 'Engine Check',
        description: 'Quarterly engine maintenance',
        requestType: 'Preventive',
        equipment: equipment[2]._id,
        equipmentCategory: 'Vehicle',
        maintenanceTeam: mechanicalTeam._id,
        assignedTo: tech3._id,
        requestedBy: manager1._id,
        scheduledDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        priority: 'Low',
        stage: 'New'
      },
      {
        subject: 'Paper Jam',
        description: 'Printer frequently jams paper',
        requestType: 'Corrective',
        equipment: equipment[3]._id,
        equipmentCategory: 'Other',
        maintenanceTeam: itTeam._id,
        requestedBy: employee1._id,
        priority: 'Low',
        stage: 'New'
      }
    ]);
    console.log('Created maintenance requests');

    console.log('\n✅ Seeding completed successfully!');
    console.log('\n📧 Default Login Credentials:');
    console.log('Admin: admin@gearguard.com / password123');
    console.log('Manager: manager@gearguard.com / password123');
    console.log('Technician: tech1@gearguard.com / password123');
    console.log('Employee: employee@gearguard.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();

