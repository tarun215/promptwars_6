/**
 * Authoritative Air Quality, Winter Smog, and Indoor Mitigation Knowledge Base.
 * Chunks are vectorized and indexed in VectorStore for Retrieval-Augmented Generation (RAG).
 */

import { DocumentChunk, IAQHack } from '../types';

export const INITIAL_KNOWLEDGE_BASE: DocumentChunk[] = [
  {
    id: 'who-aqi-guidelines-2021',
    sourceTitle: 'WHO Global Air Quality Guidelines (2021 Update)',
    sourceCategory: 'who_guidelines',
    content: `The World Health Organization (WHO) 2021 guidelines set strict targets for particulate matter:
- PM2.5 annual mean target: 5 µg/m³; 24-hour mean limit: 15 µg/m³.
- PM10 annual mean target: 15 µg/m³; 24-hour mean limit: 45 µg/m³.
- NO2 annual mean target: 10 µg/m³; 24-hour limit: 25 µg/m³.
Winter urban smog spikes frequently exceed WHO 24-hour limits by 20 to 40 times in densely populated river basins and plains (e.g. Indo-Gangetic Plains, Po Valley, Salt Lake Basin). PM2.5 particles penetrate deep into alveolar capillaries, causing systemic inflammation, cardiovascular events, and acute pediatric respiratory distress.`,
    metadata: { authority: 'WHO', year: 2021 },
  },
  {
    id: 'winter-thermal-inversion-mechanics',
    sourceTitle: 'Atmospheric Boundary Layer Thermal Inversions',
    sourceCategory: 'inversion_safety',
    content: `Winter thermal inversion occurs when cold, dense air is trapped beneath a layer of warm air aloft near the earth's surface. Under clear, calm night skies, radiative cooling of the surface creates an inversion ceiling often as low as 50 to 150 meters.
Key hazards and timings:
1. Nocturnal and early morning hours (10:00 PM - 10:30 AM): Extreme stagnation. Vehicular exhaust, solid fuel heating, and industrial emissions cannot disperse vertically, creating toxic ground-level smog pockets.
2. Afternoon solar break (12:30 PM - 3:30 PM): Ground warming destabilizes the boundary layer, temporarily expanding the mixing height and diluting PM2.5 concentrations.
3. Guidance: Never exercise outdoors before 11:00 AM during winter smog spells. Avoid opening ground-floor windows during nocturnal inversions.`,
    metadata: { topic: 'meteorology', season: 'winter' },
  },
  {
    id: 'corsi-rosenthal-box-specifications',
    sourceTitle: 'DIY Corsi-Rosenthal Box Air Purifier Protocol',
    sourceCategory: 'iaq_mitigation',
    content: `The Corsi-Rosenthal (C-R) Box is an open-source, high-efficiency, low-cost air cleaner constructed from a 20-inch box fan and four or five MERV-13 furnace filters.
Performance characteristics:
- Clean Air Delivery Rate (CADR): Yields 200 - 300 cubic feet per minute (CFM) for PM2.5 particles.
- Airflow dynamics: Using 4-5 filters drastically increases total filter surface area (~30 sq ft), lowering static pressure resistance across the fan and operating quietly.
- Particle capture: Captures over 85-90% of PM2.5 and aerosol droplets in a single pass, matching or exceeding commercial HEPA purifiers costing $400+ for less than $90 in materials.
- Construction note: Ensure duct tape completely seals all filter corner joints and shroud edges to prevent dirty air bypass. Replace filters every 5-6 months under heavy winter smog.`,
    metadata: { topic: 'cadr', low_cost: true },
  },
  {
    id: 'indoor-air-sealing-and-ventilation',
    sourceTitle: 'Indoor Air Quality (IAQ) Protocols During Severe Smog',
    sourceCategory: 'iaq_mitigation',
    content: `Indoor PM2.5 levels during severe winter inversions typically reach 60-70% of outdoor levels within 2 hours without mitigation due to envelope infiltration.
Practical hacks:
- Weatherstripping and door drafts: Use silicone door sweeps and foam tape around window sashes. A wet rolled towel at exterior door bases cuts infiltration by 25%.
- Wet Mopping Protocol: Dry sweeping resuspends deposited toxic micro-dust. Use damp microfiber mopping twice daily.
- Exhaust Fan Management: Turn off unneeded kitchen and bathroom exhaust fans when outdoor AQI is >300, as negative indoor pressure pulls outdoor smog through structural cracks.
- Cooking protection: Always cover pots, avoid deep frying and searing during smog alerts, and run recirculating hoods with activated carbon filters.`,
    metadata: { topic: 'household_tips' },
  },
  {
    id: 'sustainable-commute-and-staggering',
    sourceTitle: 'Urban Emission Reductions and Community Commute Strategies',
    sourceCategory: 'sustainable_transit',
    content: `Vehicular tailpipe emissions and cold-engine starts account for 30-45% of urban PM2.5 and toxic VOCs during winter mornings.
Community mitigation interventions:
- Shift from Solo Driving to Metro/Bus: Avoids ~150g to 180g of CO2 and 0.04g of PM2.5 per passenger-km.
- Staggered Work and School Hours: Shifting work starts from 9:00 AM to 10:30 AM flattens peak-hour congestion, reducing vehicle idling emissions by 34% across urban corridors.
- Zero-Emission Micro-hubs: Utilizing shared electric shuttle vans from transit stations prevents cold-start emissions in residential neighborhoods.`,
    metadata: { topic: 'community_impact' },
  },
  {
    id: 'vulnerable-demographics-smog-protection',
    sourceTitle: 'Protecting High-Risk Family Members from Particulate Toxicity',
    sourceCategory: 'who_guidelines',
    content: `Vulnerable demographics (infants, asthmatics, pregnant women, elderly over 65) face heightened physiological risks during severe smog:
- Pediatric considerations: Children breathe 50% more air per pound of body weight than adults, and their lungs are still developing. Keep children indoors during AQI > 200.
- Mask standards: Cloth masks and surgical masks offer less than 20% filtration for PM2.5. Well-fitted N95, KN95, or FFP2 respirators with tight seal provide >95% protection.
- Symptom monitoring: Peak flow meter tracking for asthmatics. Nebulizer readiness and pre-emptive anti-inflammatory controller medication as advised by pediatric pulmonologists.`,
    metadata: { topic: 'health_protection' },
  },
];

export const CURATED_IAQ_HACKS: IAQHack[] = [
  {
    id: 'hack-corsi-rosenthal',
    title: 'DIY Corsi-Rosenthal Box Air Cleaner',
    category: 'diy_purifier',
    effortLevel: 'moderate',
    costTier: 'low',
    estimatedPm25ReductionPercent: 88,
    summary: 'Build a hospital-grade, 250+ CADR particulate air cleaner for under $90 using 4 MERV-13 filters and a 20-inch box fan.',
    steps: [
      'Tape 4 MERV-13 furnace filters (20"x20"x1" or 2") into a 4-sided cube, ensuring airflow arrows point inwards.',
      'Cut a cardboard base from the fan box and duct-tape it securely to seal the bottom.',
      'Place a 20-inch box fan on top facing upward, pulling air up and through the 4 filters.',
      'Cut a cardboard shroud with a 15-inch circular hole and tape it to the top fan face to prevent blade recirculation vortexes.',
      'Plug in and run continuously on Medium speed in the main family living room or bedroom.',
    ],
    scientificMechanism: 'Massive filter surface area (~32 sq ft) minimizes air resistance, enabling high airflow (CFM) while mechanical fibers capture 0.3-2.5µm particles with >85% efficiency.',
  },
  {
    id: 'hack-thermal-ventilation',
    title: 'Thermal Inversion Window Timing Hack',
    category: 'ventilation',
    effortLevel: 'easy',
    costTier: 'free',
    estimatedPm25ReductionPercent: 45,
    summary: 'Coordinate home air exchange strictly during the 1:00 PM to 3:00 PM solar breakdown window to replenish oxygen without flooding rooms with ground inversion smog.',
    steps: [
      'Keep all exterior windows tightly sealed from 8:00 PM evening until 12:30 PM noon next day.',
      'Inspect weather apps for solar midday heating; verify local boundary layer dispersion.',
      'Open cross-ventilating windows for exactly 15 minutes between 1:00 PM and 2:30 PM.',
      'Close windows promptly before 4:00 PM when nocturnal inversion starts reforming.',
      'Turn on indoor DIY or HEPA air purifiers at max speed for 20 minutes immediately after closing windows.',
    ],
    scientificMechanism: 'Midday solar warming destabilizes the shallow nocturnal thermal inversion ceiling, increasing atmospheric mixing height from 100m to 800m+ and diluting toxic particulate concentrations.',
  },
  {
    id: 'hack-wet-microfiber',
    title: 'Zero-Resuspension Damp Mopping & Draft Sealing',
    category: 'cleaning',
    effortLevel: 'easy',
    costTier: 'free',
    estimatedPm25ReductionPercent: 35,
    summary: 'Eliminate toxic indoor particle resuspension and block ground-level infiltration drafts.',
    steps: [
      'Never use brooms or dry sweeping, which catapult settled toxic PM2.5 back into the breathing zone for 4+ hours.',
      'Wipe hard floors and surfaces with damp microfiber cloths rinsed in warm water twice daily.',
      'Roll a damp towel or apply adhesive silicone seals to the bottom of all exterior entrance doors.',
      'Run indoor air purifiers elevated 2 feet off the ground for optimal circulation.',
    ],
    scientificMechanism: 'Capillary water adhesion captures sub-micron particulates, preventing aerodynamic lift and mechanical resuspension caused by indoor foot traffic.',
  },
  {
    id: 'hack-natural-filtration',
    title: 'Non-Toxic Winter Heating & Safe Humidification',
    category: 'heating_safety',
    effortLevel: 'easy',
    costTier: 'free',
    estimatedPm25ReductionPercent: 60,
    summary: 'Prevent deadly indoor particulate generation from unvented heaters and incense.',
    steps: [
      'Immediately discontinue indoor burning of wood, charcoal, mosquito coils, and scented candles.',
      'If using electric space heaters, ensure oil-filled radiator or ceramic convection units rather than open glowing filament wire heaters.',
      'Maintain indoor relative humidity between 40% and 50% using ultrasonic or evaporative humidifiers with distilled or boiled water.',
      'Tap-water ultrasonic humidifiers can emit mineral particulates; always use demineralized or distilled water.',
    ],
    scientificMechanism: 'Eliminates primary indoor particulate generation (ultrafine soot and polycyclic aromatic hydrocarbons) while proper humidity maintains mucus membrane barrier resistance against viral and particulate penetration.',
  },
];
