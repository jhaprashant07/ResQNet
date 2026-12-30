/**
 * ResQNet — Demo Seed Data
 * Scenario: Cyclone Michaung Aftermath — Day 2 Response, Chennai, Tamil Nadu
 * Run: node seed.js
 */

const mongoose = require('mongoose');
const User = require('./models/User');
const Task = require('./models/Task');
const Resource = require('./models/Resource');
const Report = require('./models/Report');
const ResourceRequest = require('./models/ResourceRequest');
const SOS = require('./models/SOS');
require('dotenv').config();

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB...\n');

  // Clear all collections
  await Promise.all([
    User.deleteMany({}),
    Task.deleteMany({}),
    Resource.deleteMany({}),
    Report.deleteMany({}),
    ResourceRequest.deleteMany({}),
    SOS.deleteMany({})
  ]);
  console.log('Cleared all existing data...');

  // ─────────────────────────────────────────────
  // USERS
  // ─────────────────────────────────────────────
  const users = await User.create([
    {
      name: 'Ananya Krishnan',
      email: 'hq@resqnet.com',
      password: 'password123',
      role: 'hq',
      phone: '9840012345',
      status: 'available'
    },
    {
      name: 'Rahul Kumar',
      email: 'volunteer@resqnet.com',
      password: 'password123',
      role: 'volunteer',
      phone: '9841023456',
      skills: ['Medical', 'First Aid', 'CPR'],
      location: { lat: 13.0012, lng: 80.2565, updatedAt: new Date() },
      status: 'busy'
    },
    {
      name: 'Priya Sharma',
      email: 'priya@resqnet.com',
      password: 'password123',
      role: 'volunteer',
      phone: '9842034567',
      skills: ['Rescue', 'Boat Operation', 'Driving'],
      location: { lat: 12.9784, lng: 80.2209, updatedAt: new Date() },
      status: 'busy'
    },
    {
      name: 'Arjun Patel',
      email: 'arjun@resqnet.com',
      password: 'password123',
      role: 'volunteer',
      phone: '9843045678',
      skills: ['Logistics', 'Communication', 'Coordination'],
      location: { lat: 12.9249, lng: 80.1000, updatedAt: new Date() },
      status: 'available'
    },
    {
      name: 'Sneha Iyer',
      email: 'sneha@resqnet.com',
      password: 'password123',
      role: 'volunteer',
      phone: '9844056789',
      skills: ['Medical', 'Nursing', 'Trauma Care'],
      location: { lat: 12.9010, lng: 80.2279, updatedAt: new Date() },
      status: 'in_danger'
    },
    {
      name: 'Vikram Singh',
      email: 'vikram@resqnet.com',
      password: 'password123',
      role: 'volunteer',
      phone: '9845067890',
      skills: ['Heavy Machinery', 'Rescue', 'Structural Assessment'],
      location: { lat: 12.9311, lng: 80.2031, updatedAt: new Date() },
      status: 'available'
    }
  ]);

  const [hq, rahul, priya, arjun, sneha, vikram] = users;
  console.log('Created 6 users (1 HQ + 5 Volunteers)...');

  // ─────────────────────────────────────────────
  // TASKS
  // ─────────────────────────────────────────────
  const tasks = await Task.create([
    {
      title: 'Rescue Trapped Residents — Adyar Nagar Block B',
      description: 'Approx. 35 residents trapped on upper floors of a 4-storey building. Flood water level 8 feet. Boats required. Elderly and children present.',
      disasterType: 'cyclone',
      priority: 'critical',
      status: 'in_progress',
      location: { lat: 13.0012, lng: 80.2565, address: 'Block B, Adyar Nagar, Chennai' },
      assignedTo: rahul._id,
      createdBy: hq._id,
      resourcesNeeded: ['Rescue Boat', 'Life Jackets', 'First Aid Kit']
    },
    {
      title: 'Medical Emergency — Insulin Shortage at Velachery Camp',
      description: 'Relief camp at Velachery has 12 diabetic patients critical without insulin. Supply ran out 6 hours ago. Immediate medical response required.',
      disasterType: 'cyclone',
      priority: 'critical',
      status: 'assigned',
      location: { lat: 12.9784, lng: 80.2209, address: 'Velachery Relief Camp, Near LIC Colony, Chennai' },
      assignedTo: sneha._id,
      createdBy: hq._id,
      resourcesNeeded: ['Insulin Vials', 'Medical Kit', 'Ambulance']
    },
    {
      title: 'Food & Water Distribution — Pallikaranai Camp (2,000 people)',
      description: 'Large relief camp holding 2,000 displaced people. Food stocks nearly depleted. Distribution to be organized by zones. Children and elderly get priority.',
      disasterType: 'cyclone',
      priority: 'high',
      status: 'in_progress',
      location: { lat: 12.9389, lng: 80.2146, address: 'Pallikaranai Marshland Relief Zone, Chennai' },
      assignedTo: arjun._id,
      createdBy: hq._id,
      resourcesNeeded: ['Food Packets', 'Drinking Water', 'Temporary Tents']
    },
    {
      title: 'Structural Assessment — Collapsed Building, GST Road',
      description: 'Partial collapse of 3-storey residential building near Perungudi. Possibility of survivors in the rubble. Heavy rescue equipment needed before entry.',
      disasterType: 'cyclone',
      priority: 'high',
      status: 'assigned',
      location: { lat: 12.9679, lng: 80.2458, address: 'GST Road Near Perungudi, Chennai' },
      assignedTo: vikram._id,
      createdBy: hq._id,
      resourcesNeeded: ['Heavy Lifting Equipment', 'Rescue Ropes', 'Medical Kit']
    },
    {
      title: 'Evacuate Elderly from Perumbakkam Low-Lying Area',
      description: 'Water rising rapidly in Perumbakkam. 60+ elderly residents refusing to leave without assistance. Vehicles and volunteers needed for safe evacuation.',
      disasterType: 'flood',
      priority: 'high',
      status: 'pending',
      location: { lat: 12.9311, lng: 80.2031, address: 'Perumbakkam Main Road, Chennai' },
      assignedTo: null,
      createdBy: hq._id,
      resourcesNeeded: ['Ambulance', 'Transport Vehicle', 'Blankets']
    },
    {
      title: 'Water Purification Setup — Tambaram Community Shelter',
      description: '800 people at Tambaram shelter using untreated water from an open source. Risk of waterborne disease outbreak. Setup purification system ASAP.',
      disasterType: 'flood',
      priority: 'medium',
      status: 'pending',
      location: { lat: 12.9249, lng: 80.1000, address: 'Tambaram Govt High School Shelter, Chennai' },
      assignedTo: null,
      createdBy: hq._id,
      resourcesNeeded: ['Water Purification Tablets', 'Storage Drums', 'Drinking Water']
    },
    {
      title: 'Restore Power — Sholinganallur Emergency Substation',
      description: 'Substation tripped due to flooding. 3 hospitals and 2 shelters on the grid are running on generator backup. Backup fuel runs out in 4 hours.',
      disasterType: 'cyclone',
      priority: 'medium',
      status: 'pending',
      location: { lat: 12.9010, lng: 80.2279, address: 'Sholinganallur EB Substation, Chennai' },
      assignedTo: null,
      createdBy: hq._id,
      resourcesNeeded: ['Emergency Generator', 'Fuel Cans', 'Electrical Equipment']
    },
    {
      title: 'Set Up Emergency Communication Tower — Anna Nagar',
      description: 'Mobile network down in Anna Nagar. Deploy portable repeater tower to restore communication for rescue teams operating in the area.',
      disasterType: 'cyclone',
      priority: 'high',
      status: 'completed',
      location: { lat: 13.0848, lng: 80.2096, address: 'Anna Nagar Water Tank, Chennai' },
      assignedTo: priya._id,
      createdBy: hq._id,
      resourcesNeeded: ['Portable Repeater', 'Power Bank', 'Walkie-Talkies'],
      completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
    }
  ]);
  console.log(`Created ${tasks.length} tasks...`);

  // ─────────────────────────────────────────────
  // RESOURCES
  // ─────────────────────────────────────────────
  const resources = await Resource.create([
    {
      name: 'Drinking Water Bottles (1L)',
      category: 'water',
      quantity: 480,
      unit: 'bottles',
      status: 'low',
      location: { address: 'HQ Warehouse — Guindy, Chennai' },
      managedBy: hq._id
    },
    {
      name: 'Ready-to-Eat Food Packets',
      category: 'food',
      quantity: 220,
      unit: 'packets',
      status: 'critical',
      location: { address: 'HQ Warehouse — Guindy, Chennai' },
      managedBy: hq._id
    },
    {
      name: 'Insulin Vials (10ml)',
      category: 'medical',
      quantity: 14,
      unit: 'vials',
      status: 'critical',
      location: { address: 'Mobile Medical Unit — Velachery' },
      managedBy: hq._id
    },
    {
      name: 'First Aid Kits',
      category: 'medical',
      quantity: 38,
      unit: 'kits',
      status: 'available',
      location: { address: 'HQ Warehouse — Guindy, Chennai' },
      managedBy: hq._id
    },
    {
      name: 'Rescue Boats (Inflatable)',
      category: 'rescue_equipment',
      quantity: 3,
      unit: 'boats',
      status: 'available',
      location: { lat: 13.0082, lng: 80.2480, address: 'Adyar River Bank Staging Area' },
      managedBy: hq._id
    },
    {
      name: 'Life Jackets',
      category: 'rescue_equipment',
      quantity: 24,
      unit: 'jackets',
      status: 'available',
      location: { address: 'HQ Warehouse — Guindy, Chennai' },
      managedBy: hq._id
    },
    {
      name: 'Emergency Tents (6-person)',
      category: 'shelter',
      quantity: 42,
      unit: 'tents',
      status: 'low',
      location: { address: 'Pallikaranai Distribution Point' },
      managedBy: hq._id
    },
    {
      name: 'Blankets',
      category: 'shelter',
      quantity: 310,
      unit: 'blankets',
      status: 'low',
      location: { address: 'HQ Warehouse — Guindy, Chennai' },
      managedBy: hq._id
    },
    {
      name: 'Ambulance',
      category: 'transport',
      quantity: 2,
      unit: 'vehicles',
      status: 'available',
      location: { lat: 12.9784, lng: 80.2209, address: 'Velachery Camp — On Standby' },
      managedBy: hq._id
    },
    {
      name: 'Emergency Generator (5KVA)',
      category: 'rescue_equipment',
      quantity: 2,
      unit: 'units',
      status: 'available',
      location: { address: 'HQ Warehouse — Guindy, Chennai' },
      managedBy: hq._id
    },
    {
      name: 'Walkie-Talkie Sets',
      category: 'other',
      quantity: 10,
      unit: 'sets',
      status: 'available',
      location: { address: 'HQ Operations Room — Guindy' },
      managedBy: hq._id
    },
    {
      name: 'Rescue Ropes & Harness Sets',
      category: 'rescue_equipment',
      quantity: 12,
      unit: 'sets',
      status: 'available',
      location: { address: 'HQ Warehouse — Guindy, Chennai' },
      managedBy: hq._id
    },
    {
      name: 'Oral Rehydration Salts (ORS)',
      category: 'medical',
      quantity: 600,
      unit: 'sachets',
      status: 'available',
      location: { address: 'Mobile Medical Unit — Velachery' },
      managedBy: hq._id
    },
    {
      name: 'Oxygen Cylinders',
      category: 'medical',
      quantity: 0,
      unit: 'cylinders',
      status: 'depleted',
      location: { address: 'HQ Warehouse — Guindy, Chennai' },
      managedBy: hq._id
    }
  ]);
  console.log(`Created ${resources.length} resources...`);

  // ─────────────────────────────────────────────
  // DAMAGE REPORTS with AI Analysis
  // ─────────────────────────────────────────────
  const reports = await Report.create([
    {
      submittedBy: rahul._id,
      task: tasks[0]._id,
      disasterType: 'cyclone',
      location: { lat: 13.0012, lng: 80.2565, address: 'Adyar Nagar Block B, Chennai' },
      description: 'Entire ground floor of Block B submerged. Water level at 8 feet. 35 residents stuck on second and third floors. Seen waving from windows. Structural walls appear intact but staircase partially damaged. One elderly woman appears to have a leg injury. Children are crying and panicking.',
      casualties: 1,
      affectedArea: 'Adyar Nagar Block B — approx 200m radius flooded',
      aiAnalysis: {
        severity: 'critical',
        summary: 'Immediate life-threatening flood situation. Multiple civilians trapped with limited access. Injured person requires urgent medical evacuation. Structural integrity marginally stable.',
        recommendations: [
          'Deploy rescue boats immediately — priority ladder evacuation from second floor',
          'Send medical team for injured elderly resident — possible fracture',
          'Avoid ground floor entry — electrocution risk from submerged wiring',
          'Coordinate with NDRF for structural assessment post-rescue',
          'Set up temporary shelter within 500m for rescued residents'
        ],
        analyzedAt: new Date(Date.now() - 3 * 60 * 60 * 1000)
      }
    },
    {
      submittedBy: vikram._id,
      task: tasks[3]._id,
      disasterType: 'cyclone',
      location: { lat: 12.9679, lng: 80.2458, address: 'GST Road, Near Perungudi Signal, Chennai' },
      description: 'Three-storey residential building partially collapsed. The second-floor slab on the eastern wing has given way. Debris blocking the main road. Local residents report hearing sounds from inside the rubble around 45 minutes ago. One confirmed fatality outside. TNEB cables fallen across debris — electrocution hazard. Crowd of 200+ gathered, need crowd control.',
      casualties: 3,
      affectedArea: 'GST Road — 150m stretch blocked',
      aiAnalysis: {
        severity: 'critical',
        summary: 'High-probability survivor situation inside debris. Active electrocution hazard from downed power lines. Road blockage impeding other rescue operations in the area.',
        recommendations: [
          'Immediately contact TNEB to cut power to fallen cables before any rescue entry',
          'Deploy acoustic/vibration detection equipment for survivor location',
          'Establish 100m exclusion zone until electrical hazard cleared',
          'Route alternate traffic via Velachery Main Road',
          'Dispatch trauma surgeon along with rescue team — survivor injuries likely severe',
          'Structural engineer assessment required before heavy machinery entry'
        ],
        analyzedAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000)
      }
    },
    {
      submittedBy: arjun._id,
      task: tasks[2]._id,
      disasterType: 'flood',
      location: { lat: 12.9389, lng: 80.2146, address: 'Pallikaranai Marshland Relief Zone, Chennai' },
      description: 'Relief camp has crossed capacity — 2,400 people against 1,800 capacity. Food stocks will last maximum 6 hours. Two children showing signs of dehydration. Sanitation is a critical issue — only 8 functional toilets for 2,400 people. Open defecation spotted near water storage. Risk of cholera outbreak.',
      casualties: 0,
      affectedArea: 'Pallikaranai Relief Camp — full area',
      aiAnalysis: {
        severity: 'high',
        summary: 'Overcrowding combined with inadequate sanitation creates imminent risk of waterborne disease outbreak. Food shortage critical within 6 hours. Preventive medical intervention required now.',
        recommendations: [
          'Deploy mobile toilet units — minimum 20 additional required immediately',
          'Chlorinate all water sources — current contamination risk is high',
          'Distribute ORS sachets to all children and elderly proactively',
          'Contact District Collector for additional food supply convoy',
          'Segregate sick individuals to prevent disease spread',
          'Set up hand-washing stations at every entry point'
        ],
        analyzedAt: new Date(Date.now() - 45 * 60 * 1000)
      }
    },
    {
      submittedBy: sneha._id,
      task: tasks[1]._id,
      disasterType: 'cyclone',
      location: { lat: 12.9010, lng: 80.2279, address: 'Sholinganallur Main Road Area, Chennai' },
      description: 'Treating 40+ patients at makeshift medical post near Sholinganallur. Running critically low on medicines. 12 diabetic patients have not received insulin in 8+ hours — two showing signs of diabetic ketoacidosis. No ambulance available here. Nearest hospital is Chettinad Hospital, 3km away, but road is partially blocked. I have a patient who is unresponsive — need backup immediately.',
      casualties: 2,
      affectedArea: 'Sholinganallur — medical post serving 500m radius',
      aiAnalysis: {
        severity: 'critical',
        summary: 'Active medical emergency with potential fatality risk. Two patients in critical condition from insulin deprivation. Medical post overwhelmed. Requires immediate reinforcement and evacuation route.',
        recommendations: [
          'Dispatch ambulance with insulin, glucometer and IV fluids within 15 minutes',
          'Arrange emergency medical helicopter if road remains blocked',
          'Send backup medical volunteer with trauma kit',
          'Coordinate with Chettinad Hospital for receiving critical patients',
          'Reassign nearby rescue boat for medical evacuation if needed',
          'Establish direct radio contact with volunteer Sneha Iyer for real-time status'
        ],
        analyzedAt: new Date(Date.now() - 20 * 60 * 1000)
      }
    }
  ]);
  console.log(`Created ${reports.length} damage reports with AI analysis...`);

  // ─────────────────────────────────────────────
  // RESOURCE REQUESTS
  // ─────────────────────────────────────────────
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  const oneHourAgo = new Date(Date.now() - 1 * 60 * 60 * 1000);
  const thirtyMinAgo = new Date(Date.now() - 30 * 60 * 1000);

  const resourceRequests = await ResourceRequest.create([
    {
      requestedBy: sneha._id,
      resourceName: 'Insulin Vials (10ml)',
      category: 'medical',
      quantity: 20,
      unit: 'vials',
      urgency: 'critical',
      reason: '12 diabetic patients at Sholinganallur post have not had insulin for 8 hours. Two showing ketoacidosis symptoms. Immediate life risk.',
      status: 'approved',
      reviewedBy: hq._id,
      reviewNote: 'Dispatched 14 vials via Ambulance Unit 2 — ETA 20 mins. More incoming from govt supply.',
      createdAt: twoHoursAgo,
      updatedAt: new Date(twoHoursAgo.getTime() + 15 * 60 * 1000)
    },
    {
      requestedBy: rahul._id,
      resourceName: 'Rescue Ropes & Harness (30m)',
      category: 'rescue_equipment',
      quantity: 4,
      unit: 'sets',
      urgency: 'critical',
      reason: 'Need ropes to lower rescue team from rooftop to second floor window. Standard boat approach blocked by debris.',
      status: 'approved',
      reviewedBy: hq._id,
      reviewNote: 'Approved. 4 sets loaded with Vikram\'s team heading to Adyar.',
      createdAt: twoHoursAgo,
      updatedAt: new Date(twoHoursAgo.getTime() + 10 * 60 * 1000)
    },
    {
      requestedBy: arjun._id,
      resourceName: 'Ready-to-Eat Food Packets',
      category: 'food',
      quantity: 500,
      unit: 'packets',
      urgency: 'high',
      reason: 'Pallikaranai camp has 2,400 people. Existing stock lasts only 6 more hours. Requesting emergency resupply before situation turns critical.',
      status: 'pending',
      createdAt: oneHourAgo
    },
    {
      requestedBy: priya._id,
      resourceName: 'Portable Water Purification Unit',
      category: 'water',
      quantity: 2,
      unit: 'units',
      urgency: 'high',
      reason: 'Tambaram shelter using unsafe open water source. 800 people at risk of waterborne disease. Need purification units immediately.',
      status: 'pending',
      createdAt: oneHourAgo
    },
    {
      requestedBy: vikram._id,
      resourceName: 'Hydraulic Rescue Spreader (Jaws of Life)',
      category: 'rescue_equipment',
      quantity: 1,
      unit: 'unit',
      urgency: 'critical',
      reason: 'Building collapse at GST Road. Debris is too heavy for manual removal. Need hydraulic equipment to extract possible survivors in rubble.',
      status: 'pending',
      createdAt: thirtyMinAgo
    },
    {
      requestedBy: rahul._id,
      resourceName: 'Oxygen Cylinders (Medical Grade)',
      category: 'medical',
      quantity: 3,
      unit: 'cylinders',
      urgency: 'critical',
      reason: 'Elderly woman with suspected lung condition rescued from flooding. Showing respiratory distress. Need oxygen support.',
      status: 'rejected',
      reviewedBy: hq._id,
      reviewNote: 'Oxygen cylinders completely depleted across all units. Coordinating with Rajiv Gandhi Govt Hospital for direct supply. Ambulance being rerouted to you.',
      createdAt: twoHoursAgo,
      updatedAt: new Date(twoHoursAgo.getTime() + 25 * 60 * 1000)
    }
  ]);
  console.log(`Created ${resourceRequests.length} resource requests...`);

  // ─────────────────────────────────────────────
  // SOS ALERTS
  // ─────────────────────────────────────────────
  await SOS.create([
    {
      volunteer: sneha._id,
      location: { lat: 12.9010, lng: 80.2279 },
      message: 'Patient unresponsive! No ambulance here. Need medical backup NOW. Road flooded, cannot transport.',
      status: 'responded',
      respondedBy: hq._id,
      resolvedAt: new Date(Date.now() - 30 * 60 * 1000)
    }
  ]);
  console.log('Created 1 SOS alert...');

  // ─────────────────────────────────────────────
  // SUMMARY
  // ─────────────────────────────────────────────
  console.log('\n════════════════════════════════════════════════');
  console.log('  ResQNet Demo Seed Complete!');
  console.log('  Scenario: Cyclone Michaung — Day 2, Chennai');
  console.log('════════════════════════════════════════════════');
  console.log('\n LOGIN CREDENTIALS:');
  console.log('  HQ Coordinator  → hq@resqnet.com       / password123');
  console.log('  Volunteer 1     → volunteer@resqnet.com / password123  (Rahul — Medical)');
  console.log('  Volunteer 2     → priya@resqnet.com     / password123  (Priya — Rescue)');
  console.log('  Volunteer 3     → arjun@resqnet.com     / password123  (Arjun — Logistics)');
  console.log('  Volunteer 4     → sneha@resqnet.com     / password123  (Sneha — Nursing, has SOS)');
  console.log('  Volunteer 5     → vikram@resqnet.com    / password123  (Vikram — Heavy Rescue)');
  console.log('\n DEMO HIGHLIGHTS:');
  console.log('  Tasks       → 7 active (2 critical) + 1 completed');
  console.log('  Resources   → 14 items (2 critical, 1 depleted)');
  console.log('  Reports     → 4 damage reports with AI analysis');
  console.log('  Requests    → 6 (2 approved, 3 pending, 1 rejected)');
  console.log('  SOS Alerts  → 1 active (Sneha — Sholinganallur)');
  console.log('════════════════════════════════════════════════\n');

  await mongoose.disconnect();
};

seed().catch(console.error);
