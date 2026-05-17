const Goal = require("../models/Goal");


const getAnalyticsOverview = async (req, res) => {

    try {

        const filter = req.user.role === "manager" ? { managerId: req.user._id } : {};

        const totalGoals = await Goal.countDocuments(filter);

        const approvedGoals = await Goal.countDocuments({ ...filter, approvalStatus: "approved" });

        const rejectedGoals = await Goal.countDocuments({ ...filter, approvalStatus: "rejected" });

        const completedGoals = await Goal.countDocuments({ ...filter, status: "completed" });

        const goals = await Goal.find(filter);

        let averageProgress = 0;

        if (goals.length > 0) {

            averageProgress = goals.reduce((sum, goal) => {

                const progress = goal.targetValue > 0 ? (goal.achievedValue / goal.targetValue) * 100 : 0;
                return sum + progress;
            }, 0
            ) / goals.length;

        }

        res.status(200).json({

            totalGoals,

            approvedGoals,

            rejectedGoals,

            completedGoals,

            averageProgress: averageProgress.toFixed(2)

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


module.exports = {
    getAnalyticsOverview
};