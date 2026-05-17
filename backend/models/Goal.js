const mongoose = require("mongoose");

const quarterlyUpdateSchema = new mongoose.Schema(
  {
    quarter: {
      type: String,
      enum: ["Q1", "Q2", "Q3", "Q4"]
    },

    plannedValue: Number,

    actualValue: Number,

    progressPercentage: Number,

    employeeComment: String,

    managerComment: String,

    submittedAt: Date
  },
  {
    _id: false
  }
);

const goalSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    title: {
      type: String,
      required: true
    },

    description: {
      type: String
    },

    thrustArea: {
      type: String,
      required: true
    },

    uomType: {
      type: String,
      enum: [
        "numeric",
        "percentage",
        "timeline",
        "zero"
      ],
      required: true
    },

    measurementDirection: {
      type: String,
      enum: ["min", "max"],
      default: "max"
    },

    targetValue: {
      type: Number,
      required: true
    },

    achievedValue: {
      type: Number,
      default: 0
    },

    weightage: {
      type: Number,
      required: true,
      min: 10
    },

    status: {
      type: String,
      enum: [
        "not_started",
        "on_track",
        "completed"
      ],
      default: "not_started"
    },

    approvalStatus: {
      type: String,
      enum: [
        "draft",
        "submitted",
        "approved",
        "rejected"
      ],
      default: "draft"
    },

    locked: {
      type: Boolean,
      default: false
    },

    lockedAt: Date,

    sharedGoal: {
      type: Boolean,
      default: false
    },

    parentGoalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Goal"
    },

    quarterlyUpdates: [
      quarterlyUpdateSchema
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Goal",
  goalSchema
);