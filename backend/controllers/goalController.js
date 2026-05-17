const Goal = require("../models/Goal");
const AuditLog = require("../models/AuditLog");

const createGoal = async (req, res) => {
    try {

        const {
            title,
            description,
            thrustArea,
            uomType,
            measurementDirection,
            targetValue,
            weightage
        } = req.body;

        const existingGoals = await Goal.find({
            employeeId: req.user._id
        });

        if (existingGoals.length >= 8) {

            return res.status(400).json({
                message: "Maximum 8 goals allowed"
            });

        }

        if (weightage < 10) {

            return res.status(400).json({
                message: "Minimum weightage is 10%"
            });

        }
        const totalWeightage =
            existingGoals.reduce(
                (sum, goal) => sum + goal.weightage,
                0
            ) + weightage;

        if (totalWeightage > 100) {

            return res.status(400).json({
                message:
                    "Total weightage cannot exceed 100%"
            });

        }
        const goal = await Goal.create({

            employeeId: req.user._id,

            managerId: req.user.managerId,

            title,
            description,
            thrustArea,
            uomType,
            measurementDirection,
            targetValue,
            weightage

        });

        await AuditLog.create({ action: "CREATE", entityType: "Goal", entityId: goal._id, performedBy: req.user._id, newValue: goal });

        res.status(201).json(goal);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

const getGoals = async (req, res) => {

    try {

        let goals = [];
        if (req.user.role === "employee") {

            goals = await Goal.find({
                employeeId: req.user._id
            })
                .populate(
                    "managerId",
                    "name email department"
                )
                .sort({ createdAt: -1 });

        }

        else if (req.user.role === "manager") {
            const User = require("../models/User");
            const teamMembers = await User.find({ managerId: req.user._id }).select('_id');
            const teamMemberIds = teamMembers.map(m => m._id);

            goals = await Goal.find({
                $or: [
                    { managerId: req.user._id },
                    { employeeId: { $in: teamMemberIds } }
                ]
            })
                .populate(
                    "employeeId",
                    "name email department"
                )
                .populate(
                    "managerId",
                    "name email department"
                )
                .sort({ createdAt: -1 });
        }
        else if (req.user.role === "admin") {

            goals = await Goal.find()
                .populate(
                    "employeeId",
                    "name email department"
                )
                .populate(
                    "managerId",
                    "name email department"
                )
                .sort({ createdAt: -1 });

        }

        res.status(200).json(goals);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


const getGoalById = async (req, res) => {

    try {

        const goal = await Goal.findById(
            req.params.id
        )
            .populate(
                "employeeId",
                "name email department"
            )
            .populate(
                "managerId",
                "name email department"
            );

        if (!goal) {

            return res.status(404).json({
                message: "Goal not found"
            });

        }
        if (
            req.user.role === "employee" &&
            goal.employeeId._id.toString() !==
            req.user._id.toString()
        ) {

            return res.status(403).json({
                message: "Access denied"
            });

        }
        if (req.user.role === "manager") {
            const User = require("../models/User");
            const employee = await User.findById(goal.employeeId._id);
            const isAssignedManager = goal.managerId && goal.managerId._id.toString() === req.user._id.toString();
            const isEmployeeManager = employee && employee.managerId && employee.managerId.toString() === req.user._id.toString();
            
            if (!isAssignedManager && !isEmployeeManager) {
                return res.status(403).json({
                    message: "Access denied"
                });
            }
        }

        res.status(200).json(goal);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

const updateGoal = async (req, res) => {
    try {
        let goal = await Goal.findById(req.params.id);
        if (!goal) return res.status(404).json({ message: "Goal not found" });

        const isEmployeeOwner = req.user.role === 'employee' && goal.employeeId.toString() === req.user._id.toString() && !goal.locked && ["draft", "rejected"].includes(goal.approvalStatus);
        
        let isManagerOwner = false;
        if (req.user.role === 'manager' && goal.approvalStatus === 'submitted') {
            const User = require("../models/User");
            const employee = await User.findById(goal.employeeId);
            const isAssignedManager = goal.managerId && goal.managerId.toString() === req.user._id.toString();
            const isEmployeeManager = employee && employee.managerId && employee.managerId.toString() === req.user._id.toString();
            isManagerOwner = isAssignedManager || isEmployeeManager;
        }
        
        if (!isEmployeeOwner && !isManagerOwner) {
            return res.status(403).json({ message: "Not authorized to update this goal in its current status" });
        }

        if (req.body.weightage) {
            if (req.body.weightage < 10) return res.status(400).json({ message: "Minimum weightage is 10%" });
            const existingGoals = await Goal.find({ employeeId: goal.employeeId, _id: { $ne: goal._id } });
            const totalWeightage = existingGoals.reduce((sum, g) => sum + g.weightage, 0) + req.body.weightage;
            if (totalWeightage > 100) return res.status(400).json({ message: "Total weightage cannot exceed 100%" });
        }

        const oldValue = { targetValue: goal.targetValue, weightage: goal.weightage };
        goal = await Goal.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        
        await AuditLog.create({ action: "UPDATE", entityType: "Goal", entityId: goal._id, performedBy: req.user._id, oldValue, newValue: { targetValue: goal.targetValue, weightage: goal.weightage } });

        res.status(200).json(goal);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteGoal = async (req, res) => {

    try {

        const goal = await Goal.findById(
            req.params.id
        );

        if (!goal) {

            return res.status(404).json({
                message: "Goal not found"
            });

        }

        if (
            goal.employeeId.toString() !==
            req.user._id.toString()
        ) {

            return res.status(403).json({
                message:
                    "Not authorized to delete this goal"
            });

        }
        if (
            !["draft", "rejected"].includes(
                goal.approvalStatus
            )
        ) {

            return res.status(400).json({
                message:
                    "Goal cannot be deleted in its current status"
            });

        }

        await goal.deleteOne();
        await AuditLog.create({ action: "DELETE", entityType: "Goal", entityId: req.params.id, performedBy: req.user._id });

        res.status(200).json({
            message:
                "Goal deleted successfully",
            id: req.params.id
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


const submitGoals = async (req, res) => {

    try {

        const goals = await Goal.find({

            employeeId: req.user._id,

            approvalStatus: {
                $in: ["draft", "rejected"]
            }

        });

        if (goals.length === 0) {

            return res.status(400).json({
                message: "No goals to submit"
            });

        }

        const totalWeightage =
            goals.reduce(
                (sum, goal) =>
                    sum + goal.weightage,
                0
            );

        if (totalWeightage !== 100) {

            return res.status(400).json({
                message:
                    "Total weightage must equal 100%"
            });

        }

        await Goal.updateMany(
            { employeeId: req.user._id, approvalStatus: { $in: ["draft", "rejected"] } },
            { $set: { approvalStatus: "submitted", locked: true, managerId: req.user.managerId } }
        );
        await AuditLog.create({ action: "SUBMIT", entityType: "User", entityId: req.user._id, performedBy: req.user._id, newValue: "Goals submitted" });

        res.status(200).json({
            message:
                "Goals submitted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

const approveGoal = async (req, res) => {

    try {

        const goal = await Goal.findById(
            req.params.id
        );

        if (!goal) {

            return res.status(404).json({
                message: "Goal not found"
            });

        }

        if (
            goal.approvalStatus !== "submitted"
        ) {

            return res.status(400).json({
                message:
                    "Goal is not in submitted state"
            });

        }

        const User = require("../models/User");
        const employee = await User.findById(goal.employeeId);
        const isAssignedManager = goal.managerId && goal.managerId.toString() === req.user._id.toString();
        const isEmployeeManager = employee && employee.managerId && employee.managerId.toString() === req.user._id.toString();

        if (!isAssignedManager && !isEmployeeManager) {
            return res.status(403).json({
                message: "Not authorized to approve this goal"
            });
        }

        goal.approvalStatus = "approved";

        goal.locked = true;

        goal.lockedAt = new Date();

        await goal.save();

        res.status(200).json(goal);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

const rejectGoal = async (req, res) => {

    try {

        const goal = await Goal.findById(
            req.params.id
        );

        if (!goal) {

            return res.status(404).json({
                message: "Goal not found"
            });

        }

        if (
            goal.approvalStatus !== "submitted"
        ) {

            return res.status(400).json({
                message:
                    "Goal is not in submitted state"
            });

        }

        const User = require("../models/User");
        const employee = await User.findById(goal.employeeId);
        const isAssignedManager = goal.managerId && goal.managerId.toString() === req.user._id.toString();
        const isEmployeeManager = employee && employee.managerId && employee.managerId.toString() === req.user._id.toString();

        if (!isAssignedManager && !isEmployeeManager) {
            return res.status(403).json({
                message: "Not authorized to reject this goal"
            });
        }

        goal.approvalStatus = "rejected";

        goal.locked = false;

        goal.lockedAt = null;

        await goal.save();

        res.status(200).json(goal);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};
const addQuarterlyUpdate = async (req, res) => {

    try {

        const goal = await Goal.findById(
            req.params.id
        );

        if (!goal) {

            return res.status(404).json({
                message: "Goal not found"
            });

        }
        if (
            goal.employeeId.toString() !==
            req.user._id.toString()
        ) {

            return res.status(403).json({
                message: "Access denied"
            });

        }

        const {
            quarter,
            actualValue,
            employeeComment
        } = req.body;
        const existingQuarter =
            goal.quarterlyUpdates.find(
                (q) => q.quarter === quarter
            );

        if (existingQuarter) {

            return res.status(400).json({
                message:
                    "Quarter update already exists"
            });

        }
        const progressPercentage =
            (
                actualValue /
                goal.targetValue
            ) * 100;

        const quarterlyUpdate = {

            quarter,

            plannedValue:
                goal.targetValue,

            actualValue,

            progressPercentage,

            employeeComment,

            submittedAt: new Date()

        };

        goal.quarterlyUpdates.push(
            quarterlyUpdate
        );

        goal.achievedValue = actualValue;

        if (
            progressPercentage >= 100
        ) {

            goal.status = "completed";

        }

        else if (
            progressPercentage > 0
        ) {

            goal.status = "on_track";

        }

        await goal.save();

        res.status(200).json(goal);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};
const getQuarterlyUpdates = async (
    req,
    res
) => {

    try {

        const goal = await Goal.findById(
            req.params.id
        );

        if (!goal) {

            return res.status(404).json({
                message: "Goal not found"
            });

        }

        if (
            req.user.role === "employee" &&
            goal.employeeId.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        if (req.user.role === "manager") {
            const User = require("../models/User");
            const employee = await User.findById(goal.employeeId);
            const isAssignedManager = goal.managerId && goal.managerId.toString() === req.user._id.toString();
            const isEmployeeManager = employee && employee.managerId && employee.managerId.toString() === req.user._id.toString();

            if (!isAssignedManager && !isEmployeeManager) {
                return res.status(403).json({
                    message: "Access denied"
                });
            }
        }

        res.status(200).json(
            goal.quarterlyUpdates
        );

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

const addManagerCheckinComment = async (req, res) => {
    try {
        const goal = await Goal.findById(req.params.id);
        if (!goal) return res.status(404).json({ message: "Goal not found" });

        const User = require("../models/User");
        const employee = await User.findById(goal.employeeId);
        const isAssignedManager = goal.managerId && goal.managerId.toString() === req.user._id.toString();
        const isEmployeeManager = employee && employee.managerId && employee.managerId.toString() === req.user._id.toString();

        if (!isAssignedManager && !isEmployeeManager) {
            return res.status(403).json({ message: "Access denied" });
        }

        const { quarter, managerComment } = req.body;
        const qUpdate = goal.quarterlyUpdates.find(q => q.quarter === quarter);
        if (!qUpdate) return res.status(404).json({ message: "Quarter checkin not found" });

        qUpdate.managerComment = managerComment;
        await goal.save();
        
        await AuditLog.create({ action: "UPDATE", entityType: "Goal", entityId: goal._id, performedBy: req.user._id, newValue: `Manager comment added for ${quarter}` });

        res.status(200).json(goal);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createGoal,
    getGoals,
    getGoalById,
    updateGoal,
    deleteGoal,
    submitGoals,
    approveGoal,
    rejectGoal,
    addQuarterlyUpdate,
    getQuarterlyUpdates,
    addManagerCheckinComment
};