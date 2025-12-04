const User = require('../models/User');
const Vitals = require('../models/Vitals');
const Goals = require('../models/Goals');
const Reminders = require('../models/Reminders');
const EmergencyContact = require('../models/EmergencyContact');

// GET /patient/profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({ profile: user });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('getProfile error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// PUT /patient/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, age, medicalConditions } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (age !== undefined) updates.age = age;
    if (medicalConditions !== undefined) updates.medicalConditions = medicalConditions;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ profile: user });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('updateProfile error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// POST /patient/vitals
exports.createVitals = async (req, res) => {
  try {
    const vitals = await Vitals.create({
      user: req.user.id,
      ...req.body,
    });
    return res.status(201).json({ vitals });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('createVitals error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// PUT /patient/vitals/:id
exports.updateVitals = async (req, res) => {
  try {
    const { id } = req.params;
    const vitals = await Vitals.findOneAndUpdate(
      { _id: id, user: req.user.id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!vitals) {
      return res.status(404).json({ message: 'Vitals entry not found' });
    }
    return res.json({ vitals });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('updateVitals error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /patient/vitals/:id
exports.deleteVitals = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Vitals.findOneAndDelete({ _id: id, user: req.user.id });
    if (!deleted) {
      return res.status(404).json({ message: 'Vitals entry not found' });
    }
    return res.json({ success: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('deleteVitals error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// GET /patient/vitals/history
exports.getVitalsHistory = async (req, res) => {
  try {
    const history = await Vitals.find({ user: req.user.id })
      .sort({ recordedAt: -1 })
      .limit(365);
    return res.json({ history });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('getVitalsHistory error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// POST /patient/goals
exports.setGoals = async (req, res) => {
  try {
    const payload = {
      targetSteps: req.body.targetSteps,
      targetSleepHours: req.body.targetSleepHours,
      targetWaterIntakeLiters: req.body.targetWaterIntakeLiters,
    };

    const goals = await Goals.findOneAndUpdate(
      { user: req.user.id },
      { $set: payload },
      { new: true, upsert: true, runValidators: true }
    );
    return res.json({ goals });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('setGoals error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// GET /patient/goals
exports.getGoals = async (req, res) => {
  try {
    const goals = await Goals.findOne({ user: req.user.id });
    return res.json({ goals });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('getGoals error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// POST /patient/reminders
exports.createReminder = async (req, res) => {
  try {
    const reminder = await Reminders.create({
      user: req.user.id,
      ...req.body,
    });
    return res.status(201).json({ reminder });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('createReminder error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// GET /patient/reminders
exports.getReminders = async (req, res) => {
  try {
    const reminders = await Reminders.find({ user: req.user.id }).sort({ timeOfDay: 1 });
    return res.json({ reminders });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('getReminders error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// GET /patient/emergency-contact
exports.getEmergencyContact = async (req, res) => {
  try {
    const contact = await EmergencyContact.findOne({ user: req.user.id });
    return res.json({ contact });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('getEmergencyContact error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// POST /patient/emergency-contact
exports.setEmergencyContact = async (req, res) => {
  try {
    const { name, phone, relation } = req.body;
    const contact = await EmergencyContact.findOneAndUpdate(
      { user: req.user.id },
      { $set: { name, phone, relation } },
      { new: true, upsert: true, runValidators: true }
    );
    return res.json({ contact });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('setEmergencyContact error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};


