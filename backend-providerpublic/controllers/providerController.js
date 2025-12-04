const User = require('../models/User');
const Vitals = require('../models/Vitals');
const PatientProviderLink = require('../models/PatientProviderLink');
const ProviderNotes = require('../models/ProviderNotes');

// Helper to derive a simple risk flag from last vitals
const classifyRisk = (lastVitals) => {
  if (!lastVitals) return 'Low';
  const { systolicBP, diastolicBP, heartRate } = lastVitals;
  if (systolicBP >= 160 || diastolicBP >= 100 || heartRate >= 110) return 'High';
  if (systolicBP >= 140 || diastolicBP >= 90 || heartRate >= 100) return 'Moderate';
  return 'Low';
};

// GET /provider/patients
exports.getPatients = async (req, res) => {
  try {
    const providerId = req.user.id;

    const links = await PatientProviderLink.find({ provider: providerId }).populate('patient');

    let patients;
    if (links.length > 0) {
      patients = links.map((l) => l.patient);
    } else {
      // Fallback: all patients (hackathon / demo mode)
      patients = await User.find({ role: 'patient' }).limit(100);
    }

    const results = await Promise.all(
      patients.map(async (p) => {
        const lastVitals = await Vitals.findOne({ user: p._id })
          .sort({ recordedAt: -1 })
          .select('systolicBP diastolicBP heartRate recordedAt');
        return {
          id: p._id,
          name: p.name,
          age: p.age,
          lastVisitDate: lastVitals ? lastVitals.recordedAt : null,
          riskLevel: classifyRisk(lastVitals),
        };
      })
    );

    return res.json({ patients: results });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('getPatients error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// GET /provider/patients/:id/vitals
exports.getPatientVitals = async (req, res) => {
  try {
    const { id } = req.params;
    const providerId = req.user.id;

    const link = await PatientProviderLink.findOne({ provider: providerId, patient: id });
    if (!link) {
      // Fallback: in hackathon/demo mode we allow read of all patients
      // In real deployment this should be a 403.
    }

    const vitals = await Vitals.find({ user: id }).sort({ recordedAt: -1 }).limit(365);
    return res.json({ vitals });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('getPatientVitals error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// GET /provider/patients/:id/notes
exports.getPatientNotes = async (req, res) => {
  try {
    const { id } = req.params;
    const providerId = req.user.id;

    const link = await PatientProviderLink.findOne({ provider: providerId, patient: id });
    if (!link) {
      // Demo mode: allow, but in real environment enforce explicit linkage.
    }

    const notes = await ProviderNotes.find({ patient: id })
      .sort({ createdAt: -1 })
      .populate('provider', 'name email');

    return res.json({
      notes: notes.map((n) => ({
        id: n._id,
        note: n.note,
        createdAt: n.createdAt,
        provider: n.provider ? { id: n.provider._id, name: n.provider.name, email: n.provider.email } : null,
      })),
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('getPatientNotes error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// POST /provider/patients/:id/notes
exports.createPatientNote = async (req, res) => {
  try {
    const { id } = req.params;
    const providerId = req.user.id;
    const { note } = req.body;

    if (!note) {
      return res.status(400).json({ message: 'Note text is required' });
    }

    const link = await PatientProviderLink.findOne({ provider: providerId, patient: id });
    if (!link) {
      // Demo mode: allow, but in real environment this should be restricted.
    }

    const newNote = await ProviderNotes.create({
      provider: providerId,
      patient: id,
      note,
    });

    return res.status(201).json({
      note: {
        id: newNote._id,
        note: newNote.note,
        createdAt: newNote.createdAt,
        provider: { id: providerId },
      },
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('createPatientNote error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};


