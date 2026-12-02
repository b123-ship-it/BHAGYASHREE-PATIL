import type {
  ProjectDomain,
  ProjectMilestone,
  StudentProject,
  University,
  UniversityRegion,
} from '../types/platform.ts';

interface RawUniversitySeed {
  code: string;
  name: string;
  city: string;
  country: string;
  region: UniversityRegion;
  tier: University['tier'];
  facultyCount: number;
  studentCount: number;
}

const RAW_UNIVERSITIES: RawUniversitySeed[] = [
  { code: 'MIT', name: 'Massachusetts Institute of Technology', city: 'Cambridge', country: 'USA', region: 'North America', tier: 'Global Partner', facultyCount: 1080, studentCount: 11850 },
  { code: 'STAN', name: 'Stanford University', city: 'Stanford', country: 'USA', region: 'North America', tier: 'Global Partner', facultyCount: 2290, studentCount: 17500 },
  { code: 'IITB', name: 'Indian Institute of Technology Bombay', city: 'Mumbai', country: 'India', region: 'India Consortium', tier: 'Institute of Eminence', facultyCount: 720, studentCount: 12400 },
  { code: 'ETHZ', name: 'ETH Zurich', city: 'Zurich', country: 'Switzerland', region: 'Europe', tier: 'Global Partner', facultyCount: 560, studentCount: 24500 },
  { code: 'OXF', name: 'University of Oxford', city: 'Oxford', country: 'UK', region: 'Europe', tier: 'Global Partner', facultyCount: 1850, studentCount: 26000 },
  { code: 'CAM', name: 'University of Cambridge', city: 'Cambridge', country: 'UK', region: 'Europe', tier: 'Global Partner', facultyCount: 1720, studentCount: 24400 },
  { code: 'NUS', name: 'National University of Singapore', city: 'Singapore', country: 'Singapore', region: 'Asia-Pacific', tier: 'Global Partner', facultyCount: 2400, studentCount: 38000 },
  { code: 'TUM', name: 'Technical University of Munich', city: 'Munich', country: 'Germany', region: 'Europe', tier: 'Research Tier I', facultyCount: 650, studentCount: 50400 },
  { code: 'UTOK', name: 'University of Tokyo', city: 'Tokyo', country: 'Japan', region: 'Asia-Pacific', tier: 'Global Partner', facultyCount: 2350, studentCount: 28000 },
  { code: 'UCB', name: 'University of California, Berkeley', city: 'Berkeley', country: 'USA', region: 'North America', tier: 'Global Partner', facultyCount: 1620, studentCount: 45300 },
  { code: 'CMU', name: 'Carnegie Mellon University', city: 'Pittsburgh', country: 'USA', region: 'North America', tier: 'Research Tier I', facultyCount: 1450, studentCount: 15800 },
  { code: 'GATECH', name: 'Georgia Institute of Technology', city: 'Atlanta', country: 'USA', region: 'North America', tier: 'Research Tier I', facultyCount: 1320, studentCount: 44000 },
  { code: 'IITD', name: 'Indian Institute of Technology Delhi', city: 'New Delhi', country: 'India', region: 'India Consortium', tier: 'Institute of Eminence', facultyCount: 690, studentCount: 11200 },
  { code: 'IITM', name: 'Indian Institute of Technology Madras', city: 'Chennai', country: 'India', region: 'India Consortium', tier: 'Institute of Eminence', facultyCount: 640, studentCount: 10800 },
  { code: 'CALT', name: 'California Institute of Technology', city: 'Pasadena', country: 'USA', region: 'North America', tier: 'Global Partner', facultyCount: 320, studentCount: 2400 },
  { code: 'IMP', name: 'Imperial College London', city: 'London', country: 'UK', region: 'Europe', tier: 'Global Partner', facultyCount: 1410, studentCount: 21500 },
  { code: 'UTOR', name: 'University of Toronto', city: 'Toronto', country: 'Canada', region: 'North America', tier: 'Research Tier I', facultyCount: 2600, studentCount: 97000 },
  { code: 'TSING', name: 'Tsinghua University', city: 'Beijing', country: 'China', region: 'Asia-Pacific', tier: 'Global Partner', facultyCount: 3500, studentCount: 53000 },
  { code: 'SNU', name: 'Seoul National University', city: 'Seoul', country: 'South Korea', region: 'Asia-Pacific', tier: 'Research Tier I', facultyCount: 2150, studentCount: 29000 },
  { code: 'TUD', name: 'Delft University of Technology', city: 'Delft', country: 'Netherlands', region: 'Europe', tier: 'Research Tier I', facultyCount: 820, studentCount: 27000 },
  { code: 'EPFL', name: 'Ecole Polytechnique Federale de Lausanne', city: 'Lausanne', country: 'Switzerland', region: 'Europe', tier: 'Global Partner', facultyCount: 410, studentCount: 12600 },
  { code: 'UWAT', name: 'University of Waterloo', city: 'Waterloo', country: 'Canada', region: 'North America', tier: 'Research Tier I', facultyCount: 1380, studentCount: 42000 },
  { code: 'CORN', name: 'Cornell University', city: 'Ithaca', country: 'USA', region: 'North America', tier: 'Global Partner', facultyCount: 1710, studentCount: 25900 },
  { code: 'UMICH', name: 'University of Michigan', city: 'Ann Arbor', country: 'USA', region: 'North America', tier: 'Research Tier I', facultyCount: 3100, studentCount: 51200 },
  { code: 'PURD', name: 'Purdue University', city: 'West Lafayette', country: 'USA', region: 'North America', tier: 'Research Tier I', facultyCount: 2240, studentCount: 50800 },
  { code: 'UCLA', name: 'University of California, Los Angeles', city: 'Los Angeles', country: 'USA', region: 'North America', tier: 'Research Tier I', facultyCount: 2580, studentCount: 46400 },
  { code: 'EDIN', name: 'University of Edinburgh', city: 'Edinburgh', country: 'UK', region: 'Europe', tier: 'Research Tier I', facultyCount: 1920, studentCount: 41000 },
  { code: 'KTH', name: 'KTH Royal Institute of Technology', city: 'Stockholm', country: 'Sweden', region: 'Europe', tier: 'Research Tier I', facultyCount: 540, studentCount: 14200 },
  { code: 'POLIMI', name: 'Politecnico di Milano', city: 'Milan', country: 'Italy', region: 'Europe', tier: 'Research Tier I', facultyCount: 1460, studentCount: 47500 },
  { code: 'KAIST', name: 'Korea Advanced Institute of Science & Tech', city: 'Daejeon', country: 'South Korea', region: 'Asia-Pacific', tier: 'Institute of Eminence', facultyCount: 680, studentCount: 11300 },
  { code: 'PKU', name: 'Peking University', city: 'Beijing', country: 'China', region: 'Asia-Pacific', tier: 'Global Partner', facultyCount: 3100, studentCount: 46000 },
  { code: 'MELB', name: 'University of Melbourne', city: 'Melbourne', country: 'Australia', region: 'Asia-Pacific', tier: 'Research Tier I', facultyCount: 2450, studentCount: 52000 },
  { code: 'MCG', name: 'McGill University', city: 'Montreal', country: 'Canada', region: 'North America', tier: 'Research Tier I', facultyCount: 1750, studentCount: 39500 },
  { code: 'KYOTO', name: 'Kyoto University', city: 'Kyoto', country: 'Japan', region: 'Asia-Pacific', tier: 'Research Tier I', facultyCount: 2680, studentCount: 22600 },
  { code: 'NTU', name: 'Nanyang Technological University', city: 'Singapore', country: 'Singapore', region: 'Asia-Pacific', tier: 'Global Partner', facultyCount: 1980, studentCount: 33500 },
  { code: 'HARV', name: 'Harvard University', city: 'Cambridge', country: 'USA', region: 'North America', tier: 'Global Partner', facultyCount: 2400, studentCount: 23000 },
  { code: 'PRIN', name: 'Princeton University', city: 'Princeton', country: 'USA', region: 'North America', tier: 'Global Partner', facultyCount: 1290, studentCount: 8900 },
  { code: 'JHU', name: 'Johns Hopkins University', city: 'Baltimore', country: 'USA', region: 'North America', tier: 'Research Tier I', facultyCount: 3200, studentCount: 28800 },
  { code: 'UIUC', name: 'University of Illinois Urbana-Champaign', city: 'Champaign', country: 'USA', region: 'North America', tier: 'Research Tier I', facultyCount: 2610, studentCount: 56900 },
  { code: 'UTEX', name: 'University of Texas at Austin', city: 'Austin', country: 'USA', region: 'North America', tier: 'Research Tier I', facultyCount: 3150, studentCount: 52300 },
  { code: 'UWSEA', name: 'University of Washington', city: 'Seattle', country: 'USA', region: 'North America', tier: 'Research Tier I', facultyCount: 2950, studentCount: 49500 },
  { code: 'IITK', name: 'Indian Institute of Technology Kanpur', city: 'Kanpur', country: 'India', region: 'India Consortium', tier: 'Institute of Eminence', facultyCount: 540, studentCount: 9500 },
  { code: 'IITKGP', name: 'Indian Institute of Technology Kharagpur', city: 'Kharagpur', country: 'India', region: 'India Consortium', tier: 'Institute of Eminence', facultyCount: 790, studentCount: 16200 },
  { code: 'IISC', name: 'Indian Institute of Science Bengaluru', city: 'Bengaluru', country: 'India', region: 'India Consortium', tier: 'Institute of Eminence', facultyCount: 480, studentCount: 5100 },
  { code: 'IIITH', name: 'IIIT Hyderabad', city: 'Hyderabad', country: 'India', region: 'India Consortium', tier: 'Research Tier I', facultyCount: 165, studentCount: 2800 },
  { code: 'BITS', name: 'BITS Pilani', city: 'Pilani', country: 'India', region: 'India Consortium', tier: 'Institute of Eminence', facultyCount: 590, studentCount: 18400 },
  { code: 'NITT', name: 'National Institute of Technology Trichy', city: 'Tiruchirappalli', country: 'India', region: 'India Consortium', tier: 'Research Tier I', facultyCount: 340, studentCount: 7400 },
  { code: 'JADAV', name: 'Jadavpur University', city: 'Kolkata', country: 'India', region: 'India Consortium', tier: 'Research Tier I', facultyCount: 620, studentCount: 11800 },
  { code: 'ANNA', name: 'Anna University', city: 'Chennai', country: 'India', region: 'India Consortium', tier: 'Research Tier I', facultyCount: 840, studentCount: 16400 },
  { code: 'RWTH', name: 'RWTH Aachen University', city: 'Aachen', country: 'Germany', region: 'Europe', tier: 'Research Tier I', facultyCount: 580, studentCount: 47200 },
];

export const INITIAL_UNIVERSITIES: University[] = RAW_UNIVERSITIES.map((uni, idx) => {
  const ring = (idx % 3) + 1 as 1 | 2 | 3;
  const countInRing = ring === 1 ? 17 : ring === 2 ? 17 : 16;
  const posInRing = Math.floor(idx / 3);
  return {
    id: `uni-${String(idx + 1).padStart(2, '0')}`,
    ...uni,
    orbitRing: ring,
    angleDeg: Math.round((posInRing / countInRing) * 360 * 10) / 10,
  };
});

function buildMilestones(progress: number, advisor: string): ProjectMilestone[] {
  const stages = [
    { title: 'Problem Charter & Literature Baseline', deliverable: 'Signed research proposal & feasibility matrix' },
    { title: 'Core System Architecture', deliverable: 'Hardware/software schematic & interface specification' },
    { title: 'Prototype & Simulation Build', deliverable: 'Working lab prototype with testbench scripts' },
    { title: 'Cross-Campus Validation', deliverable: 'Benchmark dataset & peer telemetry verification' },
    { title: 'Reliability & Safety Audit', deliverable: 'Stress-test dossier & error-recovery report' },
    { title: 'Final Jury & Faculty Sign-Off', deliverable: 'Archived capstone thesis & open-source release' },
  ];

  return stages.map((stage, index) => {
    const threshold = Math.round(((index + 1) / stages.length) * 100);
    const prevThreshold = Math.round((index / stages.length) * 100);
    const stageCompleted = progress >= threshold || progress === 100;
    const stageProgress = stageCompleted
      ? 100
      : progress <= prevThreshold
      ? 0
      : Math.round(((progress - prevThreshold) / (threshold - prevThreshold)) * 100);

    return {
      id: `ms-${index + 1}`,
      title: stage.title,
      deliverable: stage.deliverable,
      completed: stageCompleted,
      progress: stageProgress,
      verifiedBy: stageCompleted ? advisor : undefined,
    };
  });
}

interface RawProjectSeed {
  title: string;
  summary: string;
  domain: ProjectDomain;
  universityIdx: number;
  leadStudent: string;
  facultyAdvisor: string;
  progress: number;
  isMyProject?: boolean;
  imageUrl?: string;
  facultyNotes: string;
}

const RAW_PROJECTS: RawProjectSeed[] = [
  {
    title: 'Autonomous Microgrid & Robotic Docking Nexus',
    summary: 'Flagship multi-university microgrid controller integrating solid-state lithium-hydrogen storage stacks with an autonomous omni-wheel maintenance rover for continuous campus power balancing.',
    domain: 'Clean Energy',
    universityIdx: 2,
    leadStudent: 'Bhagyashree Patel',
    facultyAdvisor: 'Prof. Arvind Krishnan',
    progress: 100,
    isMyProject: true,
    imageUrl: '/src/assets/images/flagship_quantum_grid_1796226157238.jpg',
    facultyNotes: 'All 6 capstone milestones verified at 100% completion. Autonomous battery-swap docking achieved 99.4% uptime during the 72-hour IIT Bombay microgrid trial.',
  },
  {
    title: 'Auto-Fluidic Micro-Bioanalyzer Cartridge',
    summary: 'Closed-loop microfluidic diagnostic unit utilizing optical laser scatter detection and anodized thermal chambers for rapid campus clinical pathogen screening.',
    domain: 'Biotech & Health',
    universityIdx: 0,
    leadStudent: 'Elena Vance',
    facultyAdvisor: 'Dr. Marcus Sterling',
    progress: 100,
    imageUrl: '/src/assets/images/biotech_lab_unit_1796226157657.jpg',
    facultyNotes: 'Validated across 420 biological samples with sub-millisecond optical detection precision.',
  },
  {
    title: 'Stratospheric Carbon-Fiber Telemetry Glider',
    summary: 'High-altitude autonomous glider wing assembly equipped with dual-band GNSS telemetry, distributed strain gauges, and solar skin energy harvesting.',
    domain: 'Aerospace',
    universityIdx: 14,
    leadStudent: 'Liam Thorne',
    facultyAdvisor: 'Prof. Hannah Alverez',
    progress: 100,
    imageUrl: '/src/assets/images/aerospace_drone_frame_1796226157955.jpg',
    facultyNotes: 'Flight telemetry certified at 18km altitude simulation; actuator deflection within 0.2 deg tolerance.',
  },
  {
    title: 'Post-Quantum Lattice Key Exchange Co-Processor',
    summary: 'FPGA-accelerated Kyber-1024 cryptographic module designed for low-latency inter-university federated research networks.',
    domain: 'Quantum & Security',
    universityIdx: 3,
    leadStudent: 'Lukas Meier',
    facultyAdvisor: 'Prof. Stefan Keller',
    progress: 92,
    facultyNotes: 'Hardware synthesis complete; awaiting side-channel power analysis sign-off.',
  },
  {
    title: 'Bipedal Rough-Terrain Rescue Exoskeleton',
    summary: 'Compliant series-elastic actuator leg joints paired with onboard LiDAR terrain anticipation for disaster response teams.',
    domain: 'AI & Robotics',
    universityIdx: 10,
    leadStudent: 'Aarav Mehta',
    facultyAdvisor: 'Dr. Priya Nair',
    progress: 88,
    facultyNotes: 'Stair-climbing gait verified in lab; outdoor rubble test scheduled.',
  },
  {
    title: 'Urban Heat-Island Passive Radiative Roof Tiles',
    summary: 'Barium-sulfate composite ceramic tiles engineered to reflect 96% solar irradiance while emitting mid-infrared thermal energy.',
    domain: 'Climate Systems',
    universityIdx: 6,
    leadStudent: 'Wei Lin Tan',
    facultyAdvisor: 'Prof. Grace Koh',
    progress: 100,
    facultyNotes: 'Sustained 4.8°C sub-ambient surface cooling verified across monsoon and dry cycles.',
  },
  {
    title: 'Tactile Braille Refreshable Display Matrix',
    summary: 'Low-cost piezoelectric pin array translating real-time STEM mathematical equations and diagrams for visually impaired students.',
    domain: 'EdTech & Accessibility',
    universityIdx: 12,
    leadStudent: 'Rohan Deshmukh',
    facultyAdvisor: 'Prof. Kavita Rao',
    progress: 95,
    facultyNotes: 'LaTeX-to-tactile parser passes 98% of undergraduate calculus symbol benchmarks.',
  },
  {
    title: 'Smart Bridge Acoustic Emission Crack Monitor',
    summary: 'Self-powered piezoelectric sensor nodes detecting micro-fracture propagation in pre-stressed concrete highway spans.',
    domain: 'Civic Infrastructure',
    universityIdx: 7,
    leadStudent: 'Jonas Weber',
    facultyAdvisor: 'Prof. Klaus Becker',
    progress: 78,
    facultyNotes: 'Edge FFT anomaly classifier deployed on 12 bridge pylons.',
  },
  {
    title: 'Direct-Air Carbon Capture MOF Contactor',
    summary: '3D-printed structured metal-organic framework monoliths reducing thermal desorption energy by 34% in modular capture units.',
    domain: 'Climate Systems',
    universityIdx: 9,
    leadStudent: 'Maya Lin',
    facultyAdvisor: 'Dr. David Okafor',
    progress: 84,
    facultyNotes: 'Adsorption cycling stable through 150 regeneration loops.',
  },
  {
    title: 'Swarm Underwater Coral Reef Photogrammetry Rig',
    summary: 'Autonomous tethered buoyancy AUV trio reconstructing millimeter-scale 3D coral bleaching maps using acoustic localization.',
    domain: 'AI & Robotics',
    universityIdx: 31,
    leadStudent: 'Chloe Harper',
    facultyAdvisor: 'Prof. Ian Mitchell',
    progress: 100,
    facultyNotes: 'Great Barrier Reef pilot survey successfully generated 1.2 billion point-cloud vertices.',
  },
  {
    title: 'Solid-State Sodium-Ion Campus Shuttle Pack',
    summary: 'Cobalt-free Prussian white cathode cell stack optimized for rapid 12-minute regenerative bus-stop charging.',
    domain: 'Clean Energy',
    universityIdx: 17,
    leadStudent: 'Chen Hao',
    facultyAdvisor: 'Prof. Li Wei',
    progress: 81,
    facultyNotes: 'Cycle retention at 93% after 800 fast-charge cycles.',
  },
  {
    title: 'Wearable Continuous Lactate Sweat Biosensor',
    summary: 'Flexible graphene enzymatic patch streaming anaerobic threshold telemetry to collegiate sports medicine clinics.',
    domain: 'Biotech & Health',
    universityIdx: 4,
    leadStudent: 'Oliver Bennett',
    facultyAdvisor: 'Dr. Clara Hughes',
    progress: 90,
    facultyNotes: 'Calibration drift reduced below 3% across 4-hour endurance trials.',
  },
  {
    title: 'Hall-Effect Micro-Thruster Propellant Feed',
    summary: 'MEMS-etched xenon proportional micro-valve providing sub-millinewton attitude control for 3U CubeSats.',
    domain: 'Aerospace',
    universityIdx: 19,
    leadStudent: 'Sanne de Vries',
    facultyAdvisor: 'Prof. Bram Jansen',
    progress: 72,
    facultyNotes: 'Vacuum chamber firing campaign initiated.',
  },
  {
    title: 'Zero-Knowledge Academic Credential Ledger',
    summary: 'Privacy-preserving zk-SNARK verification layer enabling instant cross-border transcript and degree authentication.',
    domain: 'Quantum & Security',
    universityIdx: 21,
    leadStudent: 'Noah Tremblay',
    facultyAdvisor: 'Dr. Farah Al-Mansoor',
    progress: 100,
    facultyNotes: 'Adopted by 8 consortium registrars for pilot diploma issuance.',
  },
  {
    title: 'Seismic Base-Isolation Magnetorheological Damper',
    summary: 'Real-time viscosity-modulated structural damper tuned via accelerometer feedback to attenuate 6.5M shear waves.',
    domain: 'Civic Infrastructure',
    universityIdx: 8,
    leadStudent: 'Kenji Sato',
    facultyAdvisor: 'Prof. Haruto Tanaka',
    progress: 86,
    facultyNotes: 'Shake-table peak floor acceleration cut by 61%.',
  },
  {
    title: 'Sign-Language Real-Time Avatar Translator',
    summary: 'Transformer pose-estimation pipeline converting spoken lectures into low-latency 3D expressive sign avatars.',
    domain: 'EdTech & Accessibility',
    universityIdx: 13,
    leadStudent: 'Ananya Iyer',
    facultyAdvisor: 'Prof. Suresh Subramanian',
    progress: 94,
    facultyNotes: 'Gloss accuracy rated 94.2% by deaf-community evaluation panel.',
  },
  {
    title: 'Agrivoltaic Bifacial Canopy Yield Optimizer',
    summary: 'Dual-axis solar tracking algorithm balancing crop photosynthetically active radiation with peak grid export.',
    domain: 'Clean Energy',
    universityIdx: 45,
    leadStudent: 'Siddharth Verma',
    facultyAdvisor: 'Prof. Meera Joshi',
    progress: 100,
    facultyNotes: 'Increased combined land-use yield by 38% across semi-arid test plots.',
  },
  {
    title: 'CRISPR Point-of-Care Dengue Lateral Strip',
    summary: 'Lyophilized Cas13a paper-based assay delivering colorimetric viral confirmation in under 18 minutes without cold chain.',
    domain: 'Biotech & Health',
    universityIdx: 43,
    leadStudent: 'Divya Krishnan',
    facultyAdvisor: 'Dr. Rajeshwari Sen',
    progress: 89,
    facultyNotes: 'Clinical sensitivity measured at 96.5% on 180 banked sera.',
  },
  {
    title: 'Autonomous Runway Foreign-Object Lidar Sweep',
    summary: 'Solid-state millimeter-wave + LiDAR fusion cart detecting sub-centimeter metallic debris on active airfield tarmac.',
    domain: 'AI & Robotics',
    universityIdx: 24,
    leadStudent: 'Ethan Brooks',
    facultyAdvisor: 'Prof. Sandra Cole',
    progress: 76,
    facultyNotes: 'False-positive rate reduced under rain-fog simulation.',
  },
  {
    title: 'Perovskite-Silicon Tandem Facade Glazing',
    summary: 'Semi-transparent building-integrated photovoltaic window panel achieving 23.8% power conversion efficiency.',
    domain: 'Clean Energy',
    universityIdx: 20,
    leadStudent: 'Camille Laurent',
    facultyAdvisor: 'Prof. Henri Dubois',
    progress: 83,
    facultyNotes: 'Encapsulation passed 1,000-hour damp-heat stability test.',
  },
  {
    title: 'Floodplain Digital Twin Hydrological Forecaster',
    summary: 'Physics-informed neural operator predicting urban flash-flood inundation depth 6 hours ahead at 5m resolution.',
    domain: 'Climate Systems',
    universityIdx: 47,
    leadStudent: 'Soumya Chatterjee',
    facultyAdvisor: 'Prof. Debashish Roy',
    progress: 100,
    facultyNotes: 'Validated against 14 historical monsoon surges with 0.91 Nash-Sutcliffe score.',
  },
  {
    title: 'Haptic Laparoscopic Surgical Training Sim',
    summary: 'Force-feedback cable-driven robotic stylus reproducing realistic soft-tissue suture resistance for medical residents.',
    domain: 'Biotech & Health',
    universityIdx: 37,
    leadStudent: 'Grace Kim',
    facultyAdvisor: 'Dr. Thomas Alvarez',
    progress: 91,
    facultyNotes: '1kHz impedance control loop verified with zero instability.',
  },
  {
    title: 'Quantum Key Distribution Free-Space Telescope',
    summary: 'Compact 150mm adaptive-optics receiver terminal maintaining BB84 entanglement lock across 14km urban links.',
    domain: 'Quantum & Security',
    universityIdx: 5,
    leadStudent: 'Arthur Pendelton',
    facultyAdvisor: 'Prof. Nigel Finch',
    progress: 69,
    facultyNotes: 'Turbulence tip-tilt mirror closed-loop bandwidth reached 420Hz.',
  },
  {
    title: 'Supersonic Boundary-Layer Plasma Actuator',
    summary: 'Nanosecond-pulsed dielectric barrier discharge array delaying shock-induced flow separation on inlet ramps.',
    domain: 'Aerospace',
    universityIdx: 11,
    leadStudent: 'Carlos Mendez',
    facultyAdvisor: 'Prof. Rebecca Hayes',
    progress: 74,
    facultyNotes: 'Wind-tunnel schlieren imaging confirms 19% drag reduction.',
  },
  {
    title: 'Modular Greywater Bio-Membrane Reactor',
    summary: 'Decentralized dormitory wastewater recycling unit recovering 88% potable-grade non-drinking flush water.',
    domain: 'Civic Infrastructure',
    universityIdx: 48,
    leadStudent: 'Karthik Rajan',
    facultyAdvisor: 'Prof. Lakshmi Narayanan',
    progress: 100,
    facultyNotes: 'Running live across a 240-bed student hostel block.',
  },
  {
    title: 'Multilingual Vernacular STEM Lab Copilot',
    summary: 'Offline edge-quantized speech-to-concept lab assistant supporting 12 regional Indian and Southeast Asian languages.',
    domain: 'EdTech & Accessibility',
    universityIdx: 44,
    leadStudent: 'Neha Kulkarni',
    facultyAdvisor: 'Dr. Vikramaditya Rao',
    progress: 87,
    facultyNotes: 'Pilot deployment running across 6 rural polytechnic labs.',
  },
  {
    title: 'Soft Pneumatic Tendon Prosthetic Hand',
    summary: 'EMG-decoded 16-DOF anthropomorphic hand fabricated via multi-material silicone molding under $450 BOM.',
    domain: 'AI & Robotics',
    universityIdx: 29,
    leadStudent: 'Min-Jun Park',
    facultyAdvisor: 'Prof. Soo-Jin Cho',
    progress: 93,
    facultyNotes: 'Pinch-grip force control passed clinical dexterity trials.',
  },
  {
    title: 'Green Ammonia Solid-Oxide Fuel Cell Stack',
    summary: 'Direct ammonia-fed 5kW stationary power generator eliminating hydrogen compression storage overhead.',
    domain: 'Clean Energy',
    universityIdx: 27,
    leadStudent: 'Freja Lindqvist',
    facultyAdvisor: 'Prof. Erik Nystrom',
    progress: 79,
    facultyNotes: 'Exhaust NOx scrubbed below 2 ppm across full load sweep.',
  },
  {
    title: 'Automated Ocean Microplastic Raman Sorter',
    summary: 'Shipboard continuous-flow laser Raman spectrometer classifying polymer micro-fragments in real time.',
    domain: 'Climate Systems',
    universityIdx: 33,
    leadStudent: 'Yuki Watanabe',
    facultyAdvisor: 'Prof. Akira Mori',
    progress: 85,
    facultyNotes: 'Distinguishes PET, HDPE, and nylon down to 15 microns.',
  },
  {
    title: 'Neuromorphic Event-Camera Drone Avoidance',
    summary: 'Spiking neural network flight controller dodging fast-moving obstacles at 12 m/s with 1.8ms reaction latency.',
    domain: 'Aerospace',
    universityIdx: 1,
    leadStudent: 'Sophia Chen',
    facultyAdvisor: 'Prof. Jason Miller',
    progress: 100,
    facultyNotes: 'Demonstrated zero-collision flight through dense indoor forest maze.',
  },
  {
    title: 'Homomorphic Encrypted Genomic Query Engine',
    summary: 'CKKS-scheme encrypted GWAS computation permitting multi-hospital rare-disease allele queries without raw DNA sharing.',
    domain: 'Quantum & Security',
    universityIdx: 35,
    leadStudent: 'Daniel Goldstein',
    facultyAdvisor: 'Prof. Rachel Evans',
    progress: 82,
    facultyNotes: 'Query latency under 1.9 seconds on 100k SNP cohorts.',
  },
  {
    title: 'Self-Healing Microbial Limestone Concrete',
    summary: 'Encapsulated Bacillus spores precipitating calcite inside 0.6mm structural cracks upon moisture ingress.',
    domain: 'Civic Infrastructure',
    universityIdx: 28,
    leadStudent: 'Matteo Rossi',
    facultyAdvisor: 'Prof. Giulia Conti',
    progress: 96,
    facultyNotes: '28-day crack sealing efficiency measured at 94%.',
  },
  {
    title: 'Non-Invasive Retinal Glaucoma Smartphone Lens',
    summary: '3D-printed clip-on fundus ophthalmoscope paired with on-device optic-cup segmentation CNN.',
    domain: 'Biotech & Health',
    universityIdx: 46,
    leadStudent: 'Vikram Menon',
    facultyAdvisor: 'Dr. Anitha Balaji',
    progress: 100,
    facultyNotes: 'Field-validated across 600 rural eye-camp screenings.',
  },
  {
    title: 'Interactive Spatial Geometry AR Workbench',
    summary: 'Markerless WebXR physics sandbox helping high-school students manipulate 3D multivariable calculus surfaces.',
    domain: 'EdTech & Accessibility',
    universityIdx: 38,
    leadStudent: 'Maya Patel',
    facultyAdvisor: 'Prof. Alan Foster',
    progress: 88,
    facultyNotes: 'Deployed across 14 partner secondary school STEM clubs.',
  },
  {
    title: 'Liquid-Metal Thermal Switch for Lunar Rovers',
    summary: 'Gallium-alloy capillary thermal diode regulating avionics heat rejection across 250K lunar day-night swings.',
    domain: 'Aerospace',
    universityIdx: 22,
    leadStudent: 'Lucas Grant',
    facultyAdvisor: 'Prof. Evelyn Park',
    progress: 71,
    facultyNotes: 'Cryo-thermal vacuum cycling reached 400 cycles.',
  },
  {
    title: 'Grid-Forming SiC Inverter for Rural Microgrids',
    summary: 'Silicon-carbide 25kVA bidirectional inverter providing synthetic inertia and black-start capability.',
    domain: 'Clean Energy',
    universityIdx: 41,
    leadStudent: 'Harshvardhan Singh',
    facultyAdvisor: 'Prof. Vivek Garg',
    progress: 91,
    facultyNotes: '98.7% peak conversion efficiency confirmed on hardware-in-loop bench.',
  },
  {
    title: 'Autonomous Cobot PCB Solder Defect Inspector',
    summary: '6-axis collaborative arm with polarized ring-light macro vision flagging micro-BGA solder bridges.',
    domain: 'AI & Robotics',
    universityIdx: 49,
    leadStudent: 'Lukas Hoffmann',
    facultyAdvisor: 'Prof. Martin Schulz',
    progress: 80,
    facultyNotes: 'Throughput reaches 180 boards per hour at 99.1% recall.',
  },
  {
    title: 'Biochar-Silicate Soil Moisture Telemetry Mesh',
    summary: 'LoRaWAN subsurface dielectric probe grid optimizing drip irrigation schedules for smallholder orchards.',
    domain: 'Climate Systems',
    universityIdx: 42,
    leadStudent: 'Pranav Das',
    facultyAdvisor: 'Prof. Subhashis Ghosh',
    progress: 100,
    facultyNotes: 'Cut seasonal irrigation water draw by 31% across 40-hectare trial.',
  },
  {
    title: 'Hardware Root-of-Trust RISC-V SoC Enclave',
    summary: 'Open-silicon physical unclonable function (PUF) key vault taped out on 22nm FDSOI shuttle.',
    domain: 'Quantum & Security',
    universityIdx: 15,
    leadStudent: 'Amira Hassan',
    facultyAdvisor: 'Prof. Julian Reed',
    progress: 75,
    facultyNotes: 'Post-silicon wafer bring-up passed JTAG attestation suite.',
  },
  {
    title: 'Acoustic Transit Corridor Noise-Canceling Barrier',
    summary: 'Active metamaterial Helmholtz resonator wall attenuating low-frequency rail rumble by 14 dB.',
    domain: 'Civic Infrastructure',
    universityIdx: 16,
    leadStudent: 'Chloe Tremblay',
    facultyAdvisor: 'Prof. Marc Bouchard',
    progress: 85,
    facultyNotes: 'Full-scale 12m corridor baffle installed for acoustic testing.',
  },
];

export const INITIAL_PROJECTS: StudentProject[] = RAW_PROJECTS.map((proj, idx) => {
  const university = INITIAL_UNIVERSITIES[proj.universityIdx] ?? INITIAL_UNIVERSITIES[0];
  const emailHandle = proj.leadStudent.toLowerCase().replace(/[^a-z0-9]+/g, '.');
  const status: StudentProject['status'] =
    proj.progress >= 100
      ? '100% Completed'
      : proj.progress >= 90
      ? 'Under Faculty Review'
      : 'In Progress';

  return {
    id: `PRJ-${String(idx + 1).padStart(3, '0')}`,
    title: proj.title,
    summary: proj.summary,
    domain: proj.domain,
    universityId: university.id,
    leadStudent: proj.leadStudent,
    leadStudentEmail: proj.isMyProject
      ? 'bhagyashreep063@gmail.com'
      : `${emailHandle}@${university.code.toLowerCase()}.edu`,
    teamMembers: proj.isMyProject
      ? ['Bhagyashree Patel', 'Rohan Kulkarni', 'Ananya Deshpande']
      : [proj.leadStudent, 'Consortium Fellow A', 'Consortium Fellow B'],
    facultyAdvisor: proj.facultyAdvisor,
    progress: proj.progress,
    status,
    isMyProject: Boolean(proj.isMyProject),
    verifiedByFaculty: proj.progress >= 100,
    facultyNotes: proj.facultyNotes,
    semester: 'Fall 2026',
    imageUrl: proj.imageUrl,
    milestones: buildMilestones(proj.progress, proj.facultyAdvisor),
    updatedAt: '2026-12-01T10:30:00.000Z',
  };
});
