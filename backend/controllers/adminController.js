const User = require("../models/User");
const AuditLog = require("../models/AuditLog");

// Get all users
const getUsers = async (req, res) => {
  try {
    const users = await User.find().populate("managerId", "name email").select("-password");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all managers (for dropdown)
const getManagers = async (req, res) => {
  try {
    const managers = await User.find({ role: "manager", isActive: true }).select("name email department");
    res.status(200).json(managers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a user (Admin)
const createUser = async (req, res) => {
  try {
    const { name, email, password, role, department, designation, managerId } = req.body;
    const bcrypt = require("bcryptjs");
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const user = await User.create({
      name, email, password: hashedPassword, role, department, designation, managerId
    });
    
    await AuditLog.create({ action: "CREATE", entityType: "User", entityId: user._id, performedBy: req.user._id, newValue: `Created user ${name} (${role})` });
    
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update a user
const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Assign manager to employee
const assignManager = async (req, res) => {
  try {
    const { managerId } = req.body;
    const employee = await User.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    if (employee.role !== "employee") return res.status(400).json({ message: "Can only assign a manager to an employee" });

    const manager = await User.findById(managerId);
    if (!manager || manager.role !== "manager") return res.status(400).json({ message: "Invalid manager" });

    employee.managerId = managerId;
    await employee.save();

    const Goal = require("../models/Goal");
    await Goal.updateMany(
      { employeeId: employee._id },
      { $set: { managerId: managerId } }
    );

    await AuditLog.create({ action: "UPDATE", entityType: "User", entityId: employee._id, performedBy: req.user._id, newValue: `Assigned manager ${manager.name} to ${employee.name}` });

    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Deactivate a user
const deactivateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    await AuditLog.create({ action: "UPDATE", entityType: "User", entityId: user._id, performedBy: req.user._id, newValue: `Deactivated user ${user.name}` });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Audit Logs
const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate("performedBy", "name email role")
      .sort({ createdAt: -1 })
      .limit(100);
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get team members for a manager
const getManagerTeam = async (req, res) => {
  try {
    const managerId = req.params.id || req.user._id;
    const team = await User.find({ managerId, isActive: true }).select("-password");
    res.status(200).json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  getManagers,
  createUser,
  updateUser,
  assignManager,
  deactivateUser,
  getAuditLogs,
  getManagerTeam
};
