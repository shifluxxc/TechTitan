// For hackathon MVP these are static; in production they could be DB-driven or CMS-backed.

exports.getHealthInfo = (req, res) => {
  res.json({
    advisories: [
      {
        id: 'steps',
        title: 'Daily movement',
        summary: 'Aim for at least 150 minutes of moderate activity per week.',
        detail:
          'Walking briskly for 30 minutes five days a week can meaningfully lower cardiovascular risk. Start small and increase gradually.',
      },
      {
        id: 'sleep',
        title: 'Consistent sleep',
        summary: 'Adults usually need 7–9 hours of sleep per night.',
        detail:
          'Go to bed and wake up at similar times daily. Avoid screens and caffeine close to bedtime where possible.',
      },
      {
        id: 'hydration',
        title: 'Hydration',
        summary: 'Most adults benefit from ~2–3 liters of fluids per day.',
        detail:
          'Water needs vary by climate and health conditions. Speak to a clinician if you have kidney, heart, or liver disease.',
      },
    ],
  });
};

exports.getFacilities = (req, res) => {
  res.json({
    facilities: [
      {
        id: 'central-hospital',
        name: 'Central City General Hospital',
        address: '123 Wellness Ave, Central City',
        type: 'Hospital',
        mapLink: 'https://maps.example.com/?q=Central+City+General+Hospital',
      },
      {
        id: 'eastside-clinic',
        name: 'Eastside Preventive Care Clinic',
        address: '45 Sunrise Blvd, Eastside',
        type: 'Clinic',
        mapLink: 'https://maps.example.com/?q=Eastside+Preventive+Care+Clinic',
      },
      {
        id: 'community-vax',
        name: 'Community Vaccination Center',
        address: '8 Civic Square, Midtown',
        type: 'Vaccination Center',
        mapLink: 'https://maps.example.com/?q=Community+Vaccination+Center',
      },
    ],
  });
};


