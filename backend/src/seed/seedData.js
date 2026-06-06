const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');
const dns = require('dns');

// Set public DNS servers to resolve MongoDB Atlas SRV records
dns.setServers(['8.8.8.8', '1.1.1.1']);

// Load env vars
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import models
const User = require('../models/User');
const Farm = require('../models/Farm');
const Branch = require('../models/Branch');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const Employee = require('../models/Employee');
const Animal = require('../models/Animal');
const AnimalHealthRecord = require('../models/AnimalHealthRecord');
const Attendance = require('../models/Attendance');
const Equipment = require('../models/Equipment');
const FarmerPayment = require('../models/FarmerPayment');
const Invoice = require('../models/Invoice');
const MilkCollection = require('../models/MilkCollection');
const Order = require('../models/Order');
const ProcessingBatch = require('../models/ProcessingBatch');
const Shift = require('../models/Shift');
const Vaccination = require('../models/Vaccination');
const Vehicle = require('../models/Vehicle');
const Delivery = require('../models/Delivery');

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomItem = (items) => items[Math.floor(Math.random() * items.length)];
const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
const randomPhone = () => `+91-98${randomInt(10, 99)}-${randomInt(10000000, 99999999)}`;
const randomEmail = (name, index) => `${slugify(name)}${index}@dairy.com`;
const randomDateBetween = (start, end) => new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
const randomAddress = (city) => ({
  street: `${randomInt(10, 200)} ${randomItem(['Farm Road', 'Market Rd', 'Dairy Lane', 'Village Road', 'Main Street'])}`,
  city,
  state: 'Gujarat',
  zipCode: `${randomInt(380000, 389999)}`,
});
const randomStatus = () => randomItem(['active', 'sick', 'dry', 'sold', 'deceased']);

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/dairy-management';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Farm.deleteMany({});
    await Branch.deleteMany({});
    await Product.deleteMany({});
    await Customer.deleteMany({});
    await Farmer.deleteMany({});
    await Employee.deleteMany({});
    await Animal.deleteMany({});
    await AnimalHealthRecord.deleteMany({});
    await Attendance.deleteMany({});
    await Equipment.deleteMany({});
    await FarmerPayment.deleteMany({});
    await Invoice.deleteMany({});
    await MilkCollection.deleteMany({});
    await Order.deleteMany({});
    await ProcessingBatch.deleteMany({});
    await Shift.deleteMany({});
    await Vaccination.deleteMany({});
    await Vehicle.deleteMany({});
    await Delivery.deleteMany({});

    // --- Seed Admin User ---
    console.log('Creating admin user...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@dairy.com',
      password: 'admin123',
      role: 'admin',
      phone: '+91-9876543210',
    });

    // --- Seed Branch Manager ---
    console.log('Creating branch manager...');
    const manager = await User.create({
      name: 'Rajesh Kumar',
      email: 'manager@dairy.com',
      password: 'manager123',
      role: 'branch_manager',
      phone: '+91-9876543211',
    });

    // --- Seed Employee User ---
    console.log('Creating employee user...');
    const employee = await User.create({
      name: 'Suresh Patel',
      email: 'employee@dairy.com',
      password: 'employee123',
      role: 'employee',
      phone: '+91-9876543212',
    });

    // --- Seed Farmer User ---
    console.log('Creating farmer user...');
    const farmerUser = await User.create({
      name: 'Ramesh Sharma',
      email: 'farmer@dairy.com',
      password: 'farmer123',
      role: 'farmer',
      phone: '+91-9876543213',
    });

    // --- Seed Customer User ---
    console.log('Creating customer user...');
    const customerUser = await User.create({
      name: 'Amit Singh',
      email: 'customer@dairy.com',
      password: 'customer123',
      role: 'customer',
      phone: '+91-9876543214',
    });

    const customer = await Customer.create({
      name: customerUser.name,
      email: customerUser.email,
      phone: customerUser.phone,
      userId: customerUser._id,
      customerType: 'individual',
      address: { street: '12 Market Rd', city: 'Anand', state: 'Gujarat', zipCode: '388001' },
    });
    console.log('Creating customer record for orders...');

    // --- Seed Farm ---
    console.log('Creating farm...');
    const farm = await Farm.create({
      name: 'Green Valley Dairy Farm',
      address: {
        street: '123 Farm Road',
        city: 'Anand',
        state: 'Gujarat',
        zipCode: '388001',
        country: 'India',
      },
      establishedDate: new Date('2020-01-15'),
      owner: admin._id,
      description: 'Premium dairy farm specializing in A2 milk production',
    });

    // --- Seed Branches ---
    console.log('Creating branches...');
    const mainBranch = await Branch.create({
      farmId: farm._id,
      name: 'Main Branch - Anand',
      managerId: manager._id,
      address: {
        street: '123 Farm Road',
        city: 'Anand',
        state: 'Gujarat',
        zipCode: '388001',
      },
      capacityAnimals: 200,
      contactPhone: '+91-2692-123456',
    });

    const secondBranch = await Branch.create({
      farmId: farm._id,
      name: 'Satellite Branch - Nadiad',
      address: {
        street: '45 Dairy Lane',
        city: 'Nadiad',
        state: 'Gujarat',
        zipCode: '387001',
      },
      capacityAnimals: 100,
      contactPhone: '+91-268-654321',
    });

    console.log('Creating employees...');
    const empRecord = await Employee.create({
      branchId: mainBranch._id,
      userId: employee._id,
      firstName: 'Suresh',
      lastName: 'Patel',
      phone: employee.phone,
      email: employee.email,
      position: 'Milk Collector',
      department: 'Operations',
      salary: 18000,
      status: 'active',
    });

    const managerEmployee = await Employee.create({
      branchId: mainBranch._id,
      userId: manager._id,
      firstName: 'Rajesh',
      lastName: 'Kumar',
      phone: manager.phone,
      email: manager.email,
      position: 'Branch Manager',
      department: 'Management',
      salary: 45000,
      status: 'active',
    });

    console.log('Creating farmer...');
    const farmer = await Farmer.create({
      branchId: mainBranch._id,
      userId: farmerUser._id,
      name: farmerUser.name,
      phone: farmerUser.phone,
      email: farmerUser.email,
      status: 'active',
    });

    // --- Seed Products ---
    console.log('Creating products...');
    const products = await Product.insertMany([
      {
        name: 'Full Cream Milk',
        category: 'milk',
        unit: 'liter',
        basePrice: 50,
        sellingPrice: 60,
        stock: 500,
        minStockLevel: 50,
        description: 'Fresh full cream milk with 6% fat content',
        shelfLife: 2,
      },
      {
        name: 'Toned Milk',
        category: 'milk',
        unit: 'liter',
        basePrice: 40,
        sellingPrice: 48,
        stock: 300,
        minStockLevel: 40,
        description: 'Toned milk with 3% fat content',
        shelfLife: 2,
      },
      {
        name: 'Fresh Curd',
        category: 'curd',
        unit: 'kg',
        basePrice: 55,
        sellingPrice: 70,
        stock: 100,
        minStockLevel: 20,
        description: 'Naturally set fresh curd',
        shelfLife: 5,
      },
      {
        name: 'Desi Ghee',
        category: 'ghee',
        unit: 'kg',
        basePrice: 450,
        sellingPrice: 550,
        stock: 50,
        minStockLevel: 10,
        description: 'Pure A2 cow ghee made from traditional bilona method',
        shelfLife: 180,
      },
      {
        name: 'Fresh Butter',
        category: 'butter',
        unit: 'kg',
        basePrice: 350,
        sellingPrice: 420,
        stock: 30,
        minStockLevel: 10,
        description: 'Freshly churned white butter',
        shelfLife: 15,
      },
      {
        name: 'Fresh Paneer',
        category: 'paneer',
        unit: 'kg',
        basePrice: 280,
        sellingPrice: 350,
        stock: 40,
        minStockLevel: 10,
        description: 'Fresh soft paneer',
        shelfLife: 5,
      },
      {
        name: 'Buttermilk',
        category: 'buttermilk',
        unit: 'liter',
        basePrice: 20,
        sellingPrice: 30,
        stock: 200,
        minStockLevel: 30,
        description: 'Traditional masala buttermilk',
        shelfLife: 2,
      },
      {
        name: 'Fresh Cream',
        category: 'cream',
        unit: 'kg',
        basePrice: 250,
        sellingPrice: 320,
        stock: 25,
        minStockLevel: 5,
        description: 'Fresh cream with 25% fat',
        shelfLife: 7,
      },
    ]);

    console.log('Creating sample milk collections (last 7 days)...');
    const milkProduct = products.find((p) => p.name === 'Full Cream Milk');
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(8, 0, 0, 0);
      const liters = 80 + Math.floor(Math.random() * 40);
      await MilkCollection.create({
        farmerId: farmer._id,
        branchId: mainBranch._id,
        session: 'morning',
        collectionDate: d,
        quantityLiters: liters,
        fatPercentage: 4 + Math.random(),
        snfPercentage: 8.5,
        ratePerLiter: 45,
        collectedBy: employee._id,
      });
    }

    console.log('Creating sample order and delivery...');
    const order = await Order.create({
      customerId: customer._id,
      items: [
        {
          product: milkProduct._id,
          quantity: 2,
          unitPrice: milkProduct.sellingPrice,
          totalPrice: milkProduct.sellingPrice * 2,
        },
      ],
      totalAmount: milkProduct.sellingPrice * 2,
      discount: 0,
      netAmount: milkProduct.sellingPrice * 2,
      status: 'confirmed',
      paymentMethod: 'cash',
      createdBy: admin._id,
    });

    await Delivery.create({
      orderId: order._id,
      customerId: customer._id,
      driverId: empRecord._id,
      scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: 'scheduled',
      deliveryAddress: customer.address,
    });

    console.log('Creating additional customer, invoice, farm operations data...');
    const customerUser2 = await User.create({
      name: 'Neha Patel',
      email: 'customer2@dairy.com',
      password: 'customer123',
      role: 'customer',
      phone: '+91-9876543215',
    });

    const customer2 = await Customer.create({
      name: customerUser2.name,
      email: customerUser2.email,
      phone: customerUser2.phone,
      userId: customerUser2._id,
      customerType: 'individual',
      address: { street: '78 Dairy Park', city: 'Nadiad', state: 'Gujarat', zipCode: '387001' },
    });

    const driverUser = await User.create({
      name: 'Mahesh Joshi',
      email: 'driver@dairy.com',
      password: 'driver123',
      role: 'employee',
      phone: '+91-9876543216',
    });

    const driverEmployee = await Employee.create({
      branchId: mainBranch._id,
      userId: driverUser._id,
      firstName: 'Mahesh',
      lastName: 'Joshi',
      phone: driverUser.phone,
      email: driverUser.email,
      position: 'Delivery Driver',
      department: 'Logistics',
      salary: 22000,
      status: 'active',
    });

    const animals = await Animal.insertMany([
      {
        branchId: mainBranch._id,
        tagNumber: 'GVF-1001',
        breed: 'Jersey',
        species: 'cow',
        gender: 'female',
        dateOfBirth: new Date('2020-08-14'),
        weight: 470,
        status: 'active',
        lactationStatus: 'lactating',
        purchaseDate: new Date('2021-01-12'),
        purchasePrice: 52000,
        notes: 'High-yielding A2 cow with consistent morning production.',
      },
      {
        branchId: mainBranch._id,
        tagNumber: 'GVF-1002',
        breed: 'Sahiwal',
        species: 'cow',
        gender: 'female',
        dateOfBirth: new Date('2019-11-02'),
        weight: 520,
        status: 'dry',
        lactationStatus: 'dry',
        purchaseDate: new Date('2020-02-24'),
        purchasePrice: 58000,
        notes: 'Veteran cow currently in dry period, under nutritional monitoring.',
      },
      {
        branchId: mainBranch._id,
        tagNumber: 'GVF-1003',
        breed: 'Murrah',
        species: 'buffalo',
        gender: 'female',
        dateOfBirth: new Date('2021-03-30'),
        weight: 600,
        status: 'active',
        lactationStatus: 'lactating',
        purchaseDate: new Date('2021-07-18'),
        purchasePrice: 78000,
        notes: 'Premium buffalo producing high-fat milk for ghee processing.',
      },
      {
        branchId: mainBranch._id,
        tagNumber: 'GVF-1004',
        breed: 'Jamunapari',
        species: 'goat',
        gender: 'female',
        dateOfBirth: new Date('2022-05-21'),
        weight: 70,
        status: 'active',
        lactationStatus: 'not_applicable',
        purchaseDate: new Date('2022-10-10'),
        purchasePrice: 12000,
        notes: 'Goat herd member used for weekend speciality product trials.',
      },
      {
        branchId: mainBranch._id,
        tagNumber: 'GVF-1005',
        breed: 'Gir',
        species: 'cow',
        gender: 'female',
        dateOfBirth: new Date('2023-01-14'),
        weight: 430,
        status: 'active',
        lactationStatus: 'pregnant',
        purchaseDate: new Date('2023-05-30'),
        purchasePrice: 54000,
        notes: 'Healthy Gir cow in second trimester, due for vaccination cycle.',
      },
    ]);

    await AnimalHealthRecord.create([
      {
        animalId: animals[1]._id,
        recordDate: new Date('2024-05-10'),
        condition: 'Dry period transition',
        symptoms: ['reduced feed intake', 'dullness'],
        diagnosis: 'Normal dry-off cycle',
        treatment: 'Balanced dry cow ration and vitamin supplementation',
        veterinarian: 'Dr. Mehta',
        cost: 950,
        followUpDate: new Date('2024-05-20'),
        notes: 'Monitor body condition and udder health during dry period.',
      },
      {
        animalId: animals[2]._id,
        recordDate: new Date('2024-05-15'),
        condition: 'Mild fever and reduced yield',
        symptoms: ['low appetite', 'slightly elevated temperature'],
        diagnosis: 'Seasonal mastitis risk',
        treatment: 'Antibiotic course and udder massage twice daily',
        veterinarian: 'Dr. Sharma',
        cost: 1450,
        followUpDate: new Date('2024-05-22'),
        notes: 'Recovery expected in 5-7 days, continue hygiene checks.',
      },
    ]);

    await Vaccination.create([
      {
        animalId: animals[0]._id,
        vaccineName: 'HS Vaccine',
        dateAdministered: new Date('2024-04-01'),
        nextDueDate: new Date('2025-04-01'),
        administeredBy: manager._id,
        batchNumber: 'HS-2024-001',
        notes: 'Annual vaccination for hemorrhagic septicemia.',
      },
      {
        animalId: animals[3]._id,
        vaccineName: 'CD&T Vaccine',
        dateAdministered: new Date('2024-03-20'),
        nextDueDate: new Date('2025-03-20'),
        administeredBy: manager._id,
        batchNumber: 'CDT-2024-004',
        notes: 'Routine vaccination for goat herd.',
      },
      {
        animalId: animals[4]._id,
        vaccineName: 'FMD Vaccine',
        dateAdministered: new Date('2024-05-05'),
        nextDueDate: new Date('2025-05-05'),
        administeredBy: employee._id,
        batchNumber: 'FMD-2024-009',
        notes: 'Prevents foot-and-mouth disease during monsoon months.',
      },
    ]);

    const equipment = await Equipment.insertMany([
      {
        name: 'Bulk Milk Cooler',
        type: 'cooling',
        serialNumber: 'EQ-BMC-2024-001',
        branchId: mainBranch._id,
        purchaseDate: new Date('2022-02-15'),
        purchasePrice: 180000,
        status: 'operational',
        lastMaintenanceDate: new Date('2024-04-20'),
        nextMaintenanceDate: new Date('2024-10-20'),
        warrantyExpiry: new Date('2026-02-14'),
        notes: 'Primary cooler for raw milk storage.',
      },
      {
        name: 'Pasteurizer Unit',
        type: 'processing',
        serialNumber: 'EQ-PST-2023-015',
        branchId: mainBranch._id,
        purchaseDate: new Date('2023-07-10'),
        purchasePrice: 220000,
        status: 'operational',
        lastMaintenanceDate: new Date('2024-05-05'),
        nextMaintenanceDate: new Date('2024-11-05'),
        warrantyExpiry: new Date('2027-07-09'),
        notes: 'In-house pasteurizer for packaged milk products.',
      },
      {
        name: 'Ghee Kettle',
        type: 'processing',
        serialNumber: 'EQ-GKE-2024-003',
        branchId: mainBranch._id,
        purchaseDate: new Date('2024-01-18'),
        purchasePrice: 85000,
        status: 'operational',
        lastMaintenanceDate: new Date('2024-04-28'),
        nextMaintenanceDate: new Date('2024-10-28'),
        warrantyExpiry: new Date('2026-01-17'),
        notes: 'Used for small batch desi ghee production.',
      },
      {
        name: 'Packaging Sealing Machine',
        type: 'packaging',
        serialNumber: 'EQ-PSM-2023-020',
        branchId: mainBranch._id,
        purchaseDate: new Date('2023-10-05'),
        purchasePrice: 96000,
        status: 'maintenance',
        lastMaintenanceDate: new Date('2024-05-12'),
        nextMaintenanceDate: new Date('2024-07-12'),
        warrantyExpiry: new Date('2026-10-04'),
        notes: 'Scheduled maintenance due after packaging line inspection.',
      },
    ]);

    const vehicles = await Vehicle.insertMany([
      {
        registrationNumber: 'GJ-23-AB-1234',
        type: 'truck',
        capacity: '2 ton',
        fuelType: 'diesel',
        status: 'available',
        assignedDriver: driverEmployee._id,
        branchId: mainBranch._id,
        lastMaintenanceDate: new Date('2024-05-10'),
        nextMaintenanceDate: new Date('2024-11-10'),
        insuranceExpiry: new Date('2025-05-01'),
        notes: 'Primary delivery truck used for scheduled customer orders.',
      },
      {
        registrationNumber: 'GJ-23-XY-5678',
        type: 'motorcycle',
        capacity: '150cc',
        fuelType: 'petrol',
        status: 'in_use',
        assignedDriver: empRecord._id,
        branchId: mainBranch._id,
        lastMaintenanceDate: new Date('2024-05-08'),
        nextMaintenanceDate: new Date('2024-08-08'),
        insuranceExpiry: new Date('2025-01-01'),
        notes: 'Local delivery bike used for express routes.',
      },
    ]);

    const shifts = await Shift.insertMany([
      { name: 'Morning Shift', startTime: '06:00', endTime: '14:00', branchId: mainBranch._id },
      { name: 'Evening Shift', startTime: '14:00', endTime: '22:00', branchId: mainBranch._id },
      { name: 'Night Shift', startTime: '22:00', endTime: '06:00', branchId: mainBranch._id },
    ]);

    const attendanceDates = [5, 4, 3, 2, 1].map((daysAgo) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      d.setHours(9, 0, 0, 0);
      return d;
    });

    for (const date of attendanceDates) {
      const checkOut = new Date(date);
      checkOut.setHours(17, 30, 0, 0);
      await Attendance.create({
        employeeId: empRecord._id,
        date,
        checkIn: date,
        checkOut,
        status: 'present',
      });
    }

    const driverCheckOut = new Date(attendanceDates[0]);
    driverCheckOut.setHours(18, 0, 0, 0);

    await Attendance.create({
      employeeId: driverEmployee._id,
      date: attendanceDates[0],
      checkIn: attendanceDates[0],
      checkOut: driverCheckOut,
      status: 'present',
      notes: 'Driver completed early route delivery.',
    });

    const batch1 = await ProcessingBatch.create({
      branchId: mainBranch._id,
      batchNumber: 'BATCH-2024-001',
      milkInputLiters: 1200,
      productOutputs: [
        { product: milkProduct._id, quantity: 760, unit: 'liter' },
        { product: products.find((p) => p.name === 'Fresh Curd')._id, quantity: 75, unit: 'kg' },
      ],
      startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000),
      status: 'completed',
      processedBy: manager._id,
      notes: 'Morning batch processed into packaged milk and curd.',
    });

    await ProcessingBatch.create({
      branchId: mainBranch._id,
      batchNumber: 'BATCH-2024-002',
      milkInputLiters: 900,
      productOutputs: [
        { product: products.find((p) => p.name === 'Desi Ghee')._id, quantity: 22, unit: 'kg' },
        { product: products.find((p) => p.name === 'Fresh Butter')._id, quantity: 18, unit: 'kg' },
      ],
      startDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      status: 'in_progress',
      processedBy: manager._id,
      notes: 'Ghee and butter batch currently in processing stage.',
    });

    await FarmerPayment.create({
      farmerId: farmer._id,
      cycleStartDate: new Date('2024-05-01'),
      cycleEndDate: new Date('2024-05-31'),
      totalMilkQuantity: 1420,
      totalAmount: 1420 * 45,
      bonusAmount: 1200,
      deductions: 380,
      status: 'paid',
      paidDate: new Date('2024-06-03'),
      paymentMethod: 'bank_transfer',
      notes: 'Monthly payment settled with quality bonus.',
    });

    const order2 = await Order.create({
      customerId: customer2._id,
      items: [
        {
          product: products.find((p) => p.name === 'Toned Milk')._id,
          quantity: 5,
          unitPrice: products.find((p) => p.name === 'Toned Milk').sellingPrice,
          totalPrice: products.find((p) => p.name === 'Toned Milk').sellingPrice * 5,
        },
      ],
      totalAmount: products.find((p) => p.name === 'Toned Milk').sellingPrice * 5,
      discount: 20,
      netAmount: products.find((p) => p.name === 'Toned Milk').sellingPrice * 5 - 20,
      status: 'processing',
      paymentStatus: 'paid',
      paymentMethod: 'card',
      deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
      notes: 'Weekly family order for home delivery.',
    });

    await Delivery.create({
      orderId: order2._id,
      customerId: customer2._id,
      driverId: driverEmployee._id,
      scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      status: 'scheduled',
      deliveryAddress: customer2.address,
    });

    await Invoice.create({
      orderId: order._id,
      customerId: customer._id,
      items: [
        {
          productName: 'Full Cream Milk',
          quantity: 2,
          unitPrice: milkProduct.sellingPrice,
          totalPrice: milkProduct.sellingPrice * 2,
        },
      ],
      subtotal: milkProduct.sellingPrice * 2,
      tax: 6,
      totalAmount: milkProduct.sellingPrice * 2 + 6,
      status: 'sent',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      notes: 'Invoice for customer home-delivered milk order.',
    });

    await Invoice.create({
      orderId: order2._id,
      customerId: customer2._id,
      items: [
        {
          productName: 'Toned Milk',
          quantity: 5,
          unitPrice: products.find((p) => p.name === 'Toned Milk').sellingPrice,
          totalPrice: products.find((p) => p.name === 'Toned Milk').sellingPrice * 5,
        },
      ],
      subtotal: products.find((p) => p.name === 'Toned Milk').sellingPrice * 5,
      tax: 12,
      totalAmount: products.find((p) => p.name === 'Toned Milk').sellingPrice * 5 + 12,
      status: 'paid',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      paidDate: new Date(),
      notes: 'Paid invoice for repeat customer order.',
    });

    console.log('\n✅ Seed data created successfully!\n');
    console.log('--- Login Credentials ---');
    console.log('Admin:    admin@dairy.com / admin123');
    console.log('Manager:  manager@dairy.com / manager123');
    console.log('Employee: employee@dairy.com / employee123');
    console.log('Farmer:   farmer@dairy.com / farmer123');
    console.log('Customer: customer@dairy.com / customer123');
    console.log('Customer2: customer2@dairy.com / customer123');
    console.log('Driver:   driver@dairy.com / driver123');
    console.log('\n--- Created ---');
    console.log(`Users: 7`);
    console.log(`Farms: 1 (${farm.name})`);
    console.log(`Branches: 2`);
    console.log(`Products: ${products.length}`);
    console.log('Customers: 2 | Farmers: 1 | Employees: 3');
    console.log('Animals: 5 | HealthRecords: 2 | Vaccinations: 3');
    console.log('Vehicles: 2 | Equipment: 4 | Shifts: 3');
    console.log('Processing batches: 2 | Invoices: 2');
    console.log('Milk collections: 7 days | Orders: 2 | Deliveries: 2');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
