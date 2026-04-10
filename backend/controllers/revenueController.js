const Appointment = require('../models/Appointment');

// GET /api/admin/revenue
// Query: ?date=YYYY-MM-DD (optional)
const getRevenue = async (req, res) => {
  try {
    const { date } = req.query;
    
    // Aggregate total revenue and revenue by day
    const aggregatePipeline = [
      { $match: { paymentStatus: 'Paid' } },
      { 
        $group: { 
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, 
          dailyRevenue: { $sum: '$fee' },
          count: { $sum: 1 }
        } 
      },
      { $sort: { _id: -1 } }
    ];

    const stats = await Appointment.aggregate(aggregatePipeline);
    
    const totalRevenue = stats.reduce((acc, curr) => acc + curr.dailyRevenue, 0);
    
    // If a specific date is requested, find it in the stats
    let specificDateRevenue = 0;
    if (date) {
      const dayStat = stats.find(s => s._id === date);
      specificDateRevenue = dayStat ? dayStat.dailyRevenue : 0;
    }

    res.json({
      totalRevenue,
      specificDateRevenue,
      date: date || 'All Time',
      dailyStats: stats
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getRevenue };
