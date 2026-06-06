const MilkCollection = require('../models/MilkCollection');
const Farmer = require('../models/Farmer');
const Employee = require('../models/Employee');
const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Farm = require('../models/Farm');
const Branch = require('../models/Branch');
const Animal = require('../models/Animal');

/**
 * @desc    Dashboard & reports aggregate stats
 * @route   GET /api/reports/dashboard
 * @access  Private (admin, branch_manager)
 */
const getDashboardReport = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      milkToday,
      farmerCount,
      activeEmployees,
      pendingDeliveries,
      lowStockProducts,
      monthlyRevenue,
      orderStats,
      milkWeekly,
      productSales,
      inventorySummary,
      entityCounts,
    ] = await Promise.all([
      MilkCollection.aggregate([
        { $match: { collectionDate: { $gte: today, $lt: tomorrow } } },
        {
          $group: {
            _id: null,
            totalLiters: { $sum: '$quantityLiters' },
            totalAmount: { $sum: '$totalAmount' },
            avgFat: { $avg: '$fatPercentage' },
            count: { $sum: 1 },
          },
        },
      ]),
      Farmer.countDocuments({ status: 'active' }),
      Employee.countDocuments({ status: 'active' }),
      Delivery.countDocuments({ status: { $in: ['scheduled', 'in_transit'] } }),
      Product.find({
        isActive: true,
        $expr: { $lt: ['$stock', '$minStockLevel'] },
      }).select('name stock minStockLevel unit'),
      Order.aggregate([
        {
          $match: {
            orderDate: { $gte: monthStart },
            status: { $nin: ['cancelled'] },
          },
        },
        {
          $group: {
            _id: null,
            revenue: { $sum: '$netAmount' },
            orders: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        { $match: { orderDate: { $gte: monthStart } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      getMilkWeeklySeries(7),
      Order.aggregate([
        { $match: { orderDate: { $gte: monthStart }, status: { $nin: ['cancelled'] } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            quantity: { $sum: '$items.quantity' },
            revenue: { $sum: '$items.totalPrice' },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 8 },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'product',
          },
        },
        { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            name: '$product.name',
            category: '$product.category',
            quantity: 1,
            revenue: 1,
          },
        },
      ]),
      Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            totalStock: { $sum: '$stock' },
            products: { $sum: 1 },
            lowStock: {
              $sum: {
                $cond: [{ $lt: ['$stock', '$minStockLevel'] }, 1, 0],
              },
            },
          },
        },
      ]),
      Promise.all([
        Farm.countDocuments({ isActive: true }),
        Branch.countDocuments({ isActive: true }),
        Animal.countDocuments({ status: 'active' }),
        Product.countDocuments({ isActive: true }),
      ]),
    ]);

    const milk = milkToday[0] || {
      totalLiters: 0,
      totalAmount: 0,
      avgFat: 0,
      count: 0,
    };
    const revenue = monthlyRevenue[0] || { revenue: 0, orders: 0 };
    const inventory = inventorySummary[0] || {
      totalStock: 0,
      products: 0,
      lowStock: 0,
    };

    res.status(200).json({
      success: true,
      data: {
        kpis: {
          totalMilkCollected: Math.round(milk.totalLiters * 10) / 10,
          totalFarmers: farmerCount,
          activeEmployees,
          pendingDeliveries,
          monthlyRevenue: Math.round(revenue.revenue * 100) / 100,
          monthlyOrders: revenue.orders,
          monthlyProfit: Math.round((revenue.revenue - milk.totalAmount) * 100) / 100,
          lowStockCount: lowStockProducts.length,
        },
        milkToday: milk,
        lowStockProducts,
        orderStats,
        charts: {
          milkWeekly,
          productSales,
          monthlyRevenueTrend: await getRevenueWeeklySeries(6),
        },
        inventory,
        entityCounts: {
          farms: entityCounts[0],
          branches: entityCounts[1],
          animals: entityCounts[2],
          products: entityCounts[3],
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

async function getMilkWeeklySeries(days) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));

  const rows = await MilkCollection.aggregate([
    { $match: { collectionDate: { $gte: start } } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$collectionDate' },
        },
        liters: { $sum: '$quantityLiters' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const result = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const found = rows.find((r) => r._id === key);
    result.push({
      day: labels[d.getDay()],
      date: key,
      liters: found ? Math.round(found.liters * 10) / 10 : 0,
    });
  }
  return result;
}

async function getRevenueWeeklySeries(weeks) {
  const result = [];
  const now = new Date();
  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const agg = await Order.aggregate([
      {
        $match: {
          orderDate: { $gte: start, $lt: end },
          status: { $nin: ['cancelled'] },
        },
      },
      { $group: { _id: null, revenue: { $sum: '$netAmount' } } },
    ]);
    result.push({
      month: start.toLocaleString('en', { month: 'short' }),
      revenue: Math.round(((agg[0]?.revenue || 0) / 100000) * 10) / 10,
    });
  }
  return result;
}

module.exports = { getDashboardReport };
