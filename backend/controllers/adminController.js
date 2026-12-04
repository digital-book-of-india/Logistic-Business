const Business = require('../models/Business');
const Partner = require('../models/Partner');
const MainCategory = require('../models/MainCategory');
const Category = require('../models/Category');
const Subcategory = require('../models/Subcategory');
const WithdrawalRequest = require('../models/WithdrawalRequest');

// @desc    Get comprehensive dashboard stats
// @route   GET /api/partner/admin/dashboard-stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
    try {
        // 1. Business Stats
        const totalBusinesses = await Business.countDocuments();
        const pendingApprovals = await Business.countDocuments({ approvalStatus: 'pending' });
        const approvedBusinesses = await Business.countDocuments({ approvalStatus: 'approved' });
        const rejectedBusinesses = await Business.countDocuments({ approvalStatus: 'rejected' });

        // 2. Partner Stats
        const totalPartners = await Partner.countDocuments();

        // 3. Financial Stats
        const revenueResult = await Business.aggregate([
            { $match: { paymentStatus: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amountPaid' } } }
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

        const pendingWithdrawals = await WithdrawalRequest.countDocuments({ status: 'pending' });
        const totalWithdrawalAmtResult = await WithdrawalRequest.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalPaidOut = totalWithdrawalAmtResult.length > 0 ? totalWithdrawalAmtResult[0].total : 0;

        // 4. Content Stats
        const totalMainCategories = await MainCategory.countDocuments();
        const totalCategories = await Category.countDocuments();
        const totalSubcategories = await Subcategory.countDocuments();

        // 5. Registration Trends (Last 7 days - complete with 0s)
        const trends = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            
            const count = await Business.countDocuments({
                createdAt: {
                    $gte: new Date(dateStr + "T00:00:00.000Z"),
                    $lte: new Date(dateStr + "T23:59:59.999Z")
                }
            });
            
            trends.push({ _id: dateStr, count });
        }

        // 6. Top Partners
        const topPartners = await Partner.find()
            .sort({ totalEarnings: -1 })
            .limit(5)
            .select('name partnerId totalEarnings walletBalance');

        // 7. Recent Activity
        const recentBusinesses = await Business.find()
            .select('businessName approvalStatus createdAt officialEmailAddress registeredByPartner')
            .populate('registeredByPartner', 'name role')
            .sort({ createdAt: -1 })
            .limit(5);

        const recentWithdrawals = await WithdrawalRequest.find()
            .populate('partner', 'name partnerId')
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(200).json({
            success: true,
            stats: {
                businesses: {
                    total: totalBusinesses,
                    pending: pendingApprovals,
                    approved: approvedBusinesses,
                    rejected: rejectedBusinesses
                },
                partners: totalPartners,
                financials: {
                    revenue: totalRevenue,
                    pendingWithdrawals,
                    totalPaidOut
                },
                content: {
                    mainCategories: totalMainCategories,
                    categories: totalCategories,
                    subcategories: totalSubcategories
                },
                trends,
                topPartners,
                recent: {
                    businesses: recentBusinesses,
                    withdrawals: recentWithdrawals
                }
            }
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
};
