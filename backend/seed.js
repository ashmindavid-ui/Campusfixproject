import { DB_VERSION } from './utils.js'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

const colleges = [
  {
    id: 'c1',
    name: 'Meridian College of Engineering & Technology',
    shortName: 'Engineering',
    code: 'MCET',
    deanName: 'Dr. Aravind Krishnan',
    email: 'engineering@meridian.edu',
    location: 'North Campus',
    description:
      'Engineering, technology and applied sciences, with shared campus facilities and student services.',
    active: true,
  },
  {
    id: 'c2',
    name: 'Meridian College of Business & Liberal Arts',
    shortName: 'Business & Arts',
    code: 'MCBLA',
    deanName: 'Dr. Kavita Rao',
    email: 'business@meridian.edu',
    location: 'Central Campus',
    description:
      'Business, economics, law and liberal arts, served by a dedicated academic and campus services team.',
    active: true,
  },
  {
    id: 'c3',
    name: 'Meridian College of Design & Architecture',
    shortName: 'Design & Architecture',
    code: 'MCDA',
    deanName: 'Prof. Maya Sen',
    email: 'design@meridian.edu',
    location: 'South Campus',
    description:
      'Design, architecture and creative practice, including studio facilities and student life support.',
    active: true,
  },
]

const departments = [
  {
    id: 'd1',
    collegeId: 'c1',
    name: 'Facilities & Maintenance',
    code: 'FAC',
    headName: 'Vikram Rao',
    headUserId: 'u4',
    email: 'facilities@meridian.edu',
    description: 'Buildings, classrooms, electrical, plumbing and general upkeep across campus.',
    categories: [
      'Electrical & lighting',
      'Plumbing & water',
      'Classroom equipment',
      'HVAC & ventilation',
      'Furniture & fixtures',
      'General maintenance',
    ],
    active: true,
  },
  {
    id: 'd2',
    collegeId: 'c1',
    name: 'IT & Network Services',
    code: 'ITN',
    headName: 'Sanjay Kulkarni',
    headUserId: 'u14',
    email: 'ithelp@meridian.edu',
    description: 'Campus network, student portal, computer labs and digital services.',
    categories: [
      'Wi-Fi & network',
      'Student portal & LMS',
      'Computer labs',
      'Software access',
      'Printing services',
    ],
    active: true,
  },
  {
    id: 'd3',
    collegeId: 'c1',
    name: 'Hostel & Accommodation',
    code: 'HST',
    headName: 'Lakshmi Menon',
    headUserId: 'u15',
    email: 'hostel@meridian.edu',
    description: 'Residence halls, room allotment, mess coordination and hostel welfare.',
    categories: [
      'Room allotment',
      'Cleanliness',
      'Mess & dining',
      'Hostel security',
      'Warden support',
    ],
    active: true,
  },
  {
    id: 'd4',
    collegeId: 'c1',
    name: 'Academic Affairs',
    code: 'ACD',
    headName: 'Dr. Neha Joshi',
    headUserId: 'u13',
    email: 'academics@meridian.edu',
    description: 'Examinations, timetables, academic support and laboratory instruction.',
    categories: [
      'Examinations',
      'Academic support',
      'Laboratories',
      'Timetable & scheduling',
      'Faculty & curriculum',
    ],
    active: true,
  },
  {
    id: 'd5',
    collegeId: 'c1',
    name: 'Cafeteria & Food Services',
    code: 'CAF',
    headName: 'Joseph Mathew',
    headUserId: 'u16',
    email: 'dining@meridian.edu',
    description: 'Food quality, hygiene, menu planning and dining service standards.',
    categories: ['Food quality', 'Hygiene', 'Pricing & billing', 'Menu & options', 'Service'],
    active: true,
  },
  {
    id: 'd6',
    collegeId: 'c1',
    name: 'Transport & Commute',
    code: 'TRN',
    headName: 'Ramesh Patil',
    headUserId: 'u18',
    email: 'transport@meridian.edu',
    description: 'Shuttle routes, timings, campus commute and transport safety.',
    categories: ['Bus routes & timings', 'Campus commute', 'Driver conduct', 'Bus safety'],
    active: true,
  },
  {
    id: 'd7',
    collegeId: 'c1',
    name: 'Safety & Security',
    code: 'SEC',
    headName: 'Kiran Rao',
    headUserId: 'u17',
    email: 'security@meridian.edu',
    description: 'Campus security, emergency response, lighting and personal safety.',
    categories: [
      'Campus safety',
      'Harassment & safety',
      'Emergency response',
      'Lighting & access',
    ],
    active: true,
  },
  {
    id: 'd8',
    collegeId: 'c1',
    name: 'Student Affairs',
    code: 'STA',
    headName: 'Dr. Anita Shah',
    headUserId: null,
    email: 'studentaffairs@meridian.edu',
    description: 'Student life, inclusion, wellbeing, clubs and scholarships.',
    categories: [
      'Inclusion & accessibility',
      'Student clubs',
      'Events & activities',
      'Counselling',
      'Scholarships',
    ],
    active: true,
  },
  {
    id: 'd9',
    collegeId: 'c2',
    name: 'Academic Affairs',
    code: 'ACA',
    headName: 'Tara Bose',
    headUserId: 'u22',
    email: 'academics@business.meridian.edu',
    description: 'Examinations, timetables and academic support for the business and arts colleges.',
    categories: [
      'Examinations',
      'Timetable & scheduling',
      'Academic support',
      'Faculty & curriculum',
    ],
    active: true,
  },
  {
    id: 'd10',
    collegeId: 'c2',
    name: 'Campus Services',
    code: 'CSV',
    headName: 'Tara Bose',
    headUserId: 'u22',
    email: 'services@business.meridian.edu',
    description: 'Dining, facilities, transport and day-to-day services for the Central Campus.',
    categories: ['Food quality', 'Hygiene', 'Facilities', 'Transport', 'Pricing & billing'],
    active: true,
  },
  {
    id: 'd11',
    collegeId: 'c2',
    name: 'Business Administration',
    code: 'BBA',
    headName: 'Dr. Kavita Rao',
    headUserId: null,
    email: 'bba@business.meridian.edu',
    description: 'Undergraduate and postgraduate business programmes, advising and placements.',
    categories: ['Course advising', 'Internships', 'Placements', 'Student support'],
    active: true,
  },
  {
    id: 'd12',
    collegeId: 'c2',
    name: 'Economics & Finance',
    code: 'ECF',
    headName: 'Prof. Sameer Joshi',
    headUserId: null,
    email: 'economics@business.meridian.edu',
    description: 'Economics, finance and research programmes with a dedicated finance lab.',
    categories: ['Coursework', 'Research', 'Finance lab', 'Academic support'],
    active: true,
  },
  {
    id: 'd13',
    collegeId: 'c2',
    name: 'Law',
    code: 'LAW',
    headName: 'Dr. Farah Khan',
    headUserId: null,
    email: 'law@business.meridian.edu',
    description: 'Law programmes, moot court, legal aid and the law library.',
    categories: ['Moot court', 'Library', 'Coursework', 'Legal aid'],
    active: true,
  },
  {
    id: 'd14',
    collegeId: 'c3',
    name: 'Design Studios & Facilities',
    code: 'DSF',
    headName: 'Arvind Nair',
    headUserId: 'u23',
    email: 'studios@design.meridian.edu',
    description: 'Studio spaces, equipment, lighting and workshop safety for design programmes.',
    categories: ['Studio equipment', 'Lighting', 'Furniture', 'Software access', 'Workshop safety'],
    active: true,
  },
  {
    id: 'd15',
    collegeId: 'c3',
    name: 'Hostel & Student Life',
    code: 'HSL',
    headName: 'Arvind Nair',
    headUserId: 'u23',
    email: 'studentlife@design.meridian.edu',
    description: 'Residence halls, dining, student clubs and wellbeing support on the South Campus.',
    categories: ['Hostel', 'Mess & dining', 'Student clubs', 'Wellbeing', 'Events & activities'],
    active: true,
  },
  {
    id: 'd16',
    collegeId: 'c3',
    name: 'Design & Visual Communication',
    code: 'DVC',
    headName: 'Prof. Maya Sen',
    headUserId: null,
    email: 'dvc@design.meridian.edu',
    description: 'Visual communication programmes, critique sessions and portfolio reviews.',
    categories: ['Coursework', 'Portfolio', 'Critique sessions', 'Academic support'],
    active: true,
  },
  {
    id: 'd17',
    collegeId: 'c3',
    name: 'Architecture',
    code: 'ARC',
    headName: 'Dr. Rohan Mehta',
    headUserId: null,
    email: 'architecture@design.meridian.edu',
    description: 'Architecture studios, site visits and the model-making lab.',
    categories: ['Studio', 'Site visits', 'Model lab', 'Coursework'],
    active: true,
  },
  {
    id: 'd18',
    collegeId: 'c3',
    name: 'Safety & Security',
    code: 'SEC',
    headName: 'Arvind Nair',
    headUserId: 'u23',
    email: 'security@design.meridian.edu',
    description: 'Campus safety, emergency response, lighting and access for the South Campus.',
    categories: ['Campus safety', 'Emergency response', 'Lighting & access', 'Harassment & safety'],
    active: true,
  },
]

const users = [
  {
    id: 'u1',
    collegeId: 'c1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@campus.edu',
    password: 'student123',
    role: 'student',
    department: 'Computer Science & Engineering',
    identifier: 'CS22B1042',
    phone: '+91 98765 43210',
    joinedAt: '2022-08-01',
    active: true,
    title: 'B.Tech CSE Â· 3rd year',
    preferences: { emailUpdates: true, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u2',
    collegeId: 'c1',
    name: 'Dr. Priya Menon',
    email: 'priya.menon@campus.edu',
    password: 'staff123',
    role: 'staff',
    department: 'Electronics & Communication',
    identifier: 'FAC-EC-014',
    phone: '+91 98450 11223',
    joinedAt: '2018-06-12',
    active: true,
    title: 'Associate Professor',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
  {
    id: 'u3',
    collegeId: 'c1',
    collegeIds: ['c1', 'c2', 'c3'],
    name: 'Riya Kapoor',
    email: 'admin@campusfix.edu',
    password: 'admin123',
    role: 'admin',
    department: 'Registrarâ€™s Office',
    identifier: 'ADM-001',
    phone: '+91 98111 20304',
    joinedAt: '2016-01-09',
    active: true,
    title: 'Campus Operations Administrator',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
  {
    id: 'u4',
    collegeId: 'c1',
    name: 'Vikram Rao',
    email: 'management@campusfix.edu',
    password: 'manage123',
    role: 'management',
    departmentId: 'd1',
    departmentIds: ['d1'],
    department: 'Facilities & Maintenance',
    identifier: 'FAC-MGR-03',
    phone: '+91 99001 44556',
    joinedAt: '2019-03-18',
    active: true,
    title: 'Facilities Manager',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
  {
    id: 'u5',
    collegeId: 'c1',
    name: 'Ananya Iyer',
    email: 'ananya.iyer@campus.edu',
    password: 'demo123',
    role: 'student',
    department: 'Design',
    identifier: 'DS23B2011',
    phone: '+91 98220 77881',
    joinedAt: '2023-08-01',
    active: true,
    title: 'B.Des Communication Design',
    preferences: { emailUpdates: true, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u6',
    collegeId: 'c1',
    name: 'Kabir Singh',
    email: 'kabir.singh@campus.edu',
    password: 'demo123',
    role: 'student',
    department: 'Mechanical Engineering',
    identifier: 'ME21B3014',
    phone: '+91 98101 55667',
    joinedAt: '2021-08-01',
    active: true,
    title: 'B.Tech Mechanical Â· 4th year',
    preferences: { emailUpdates: true, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u7',
    collegeId: 'c1',
    name: 'Meera Nair',
    email: 'meera.nair@campus.edu',
    password: 'demo123',
    role: 'staff',
    department: 'Commerce',
    identifier: 'FAC-CM-022',
    phone: '+91 98950 33445',
    joinedAt: '2020-07-20',
    active: true,
    title: 'Assistant Professor',
    preferences: { emailUpdates: false, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u8',
    collegeId: 'c1',
    name: 'Arjun Deshmukh',
    email: 'arjun.deshmukh@campus.edu',
    password: 'demo123',
    role: 'student',
    department: 'Law',
    identifier: 'LW22B4008',
    phone: '+91 97654 88990',
    joinedAt: '2022-08-01',
    active: true,
    title: 'BA LL.B Â· 4th year',
    preferences: { emailUpdates: true, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u9',
    collegeId: 'c1',
    name: 'Sneha Kulkarni',
    email: 'sneha.kulkarni@campus.edu',
    password: 'demo123',
    role: 'student',
    department: 'Biotechnology',
    identifier: 'BT23B5019',
    phone: '+91 97003 22110',
    joinedAt: '2023-08-01',
    active: true,
    title: 'B.Sc Biotechnology Â· 2nd year',
    preferences: { emailUpdates: true, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u10',
    collegeId: 'c1',
    name: 'Rahul Verma',
    email: 'rahul.verma@campus.edu',
    password: 'demo123',
    role: 'staff',
    department: 'Civil Engineering',
    identifier: 'FAC-CE-031',
    phone: '+91 99887 66554',
    joinedAt: '2017-01-15',
    active: true,
    title: 'Lab Instructor',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
  {
    id: 'u11',
    collegeId: 'c1',
    name: 'Devika Pillai',
    email: 'devika.pillai@campus.edu',
    password: 'demo123',
    role: 'student',
    department: 'Economics',
    identifier: 'EC22B6022',
    phone: '+91 96500 44332',
    joinedAt: '2022-08-01',
    active: true,
    title: 'BA Economics Â· 4th year',
    preferences: { emailUpdates: false, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u12',
    collegeId: 'c1',
    name: 'Farhan Khan',
    email: 'farhan.khan@campus.edu',
    password: 'demo123',
    role: 'student',
    department: 'Architecture',
    identifier: 'AR23B7005',
    phone: '+91 98456 12009',
    joinedAt: '2023-08-01',
    active: true,
    title: 'B.Arch Â· 2nd year',
    preferences: { emailUpdates: true, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u13',
    collegeId: 'c1',
    name: 'Dr. Neha Joshi',
    email: 'neha.joshi@campusfix.edu',
    password: 'manage123',
    role: 'management',
    departmentId: 'd4',
    departmentIds: ['d4'],
    department: 'Academic Affairs',
    identifier: 'ACD-MGR-02',
    phone: '+91 98123 77880',
    joinedAt: '2018-11-02',
    active: true,
    title: 'Academic Operations Lead',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
  {
    id: 'u14',
    collegeId: 'c1',
    name: 'Sanjay Kulkarni',
    email: 'sanjay.kulkarni@campusfix.edu',
    password: 'manage123',
    role: 'management',
    departmentId: 'd2',
    departmentIds: ['d2'],
    department: 'IT & Network Services',
    identifier: 'ITN-MGR-01',
    phone: '+91 98220 99112',
    joinedAt: '2019-05-06',
    active: true,
    title: 'IT Services Manager',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
  {
    id: 'u15',
    collegeId: 'c1',
    name: 'Lakshmi Menon',
    email: 'lakshmi.menon@campusfix.edu',
    password: 'manage123',
    role: 'management',
    departmentId: 'd3',
    departmentIds: ['d3'],
    department: 'Hostel & Accommodation',
    identifier: 'HST-MGR-01',
    phone: '+91 98470 88221',
    joinedAt: '2020-02-17',
    active: true,
    title: 'Hostel Administrator',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
  {
    id: 'u16',
    collegeId: 'c1',
    name: 'Joseph Mathew',
    email: 'joseph.mathew@campusfix.edu',
    password: 'manage123',
    role: 'management',
    departmentId: 'd5',
    departmentIds: ['d5'],
    department: 'Cafeteria & Food Services',
    identifier: 'CAF-MGR-01',
    phone: '+91 99456 11200',
    joinedAt: '2021-06-01',
    active: true,
    title: 'Food Services Manager',
    preferences: { emailUpdates: true, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u17',
    collegeId: 'c1',
    name: 'Kiran Rao',
    email: 'kiran.rao@campusfix.edu',
    password: 'manage123',
    role: 'management',
    departmentId: 'd7',
    departmentIds: ['d7'],
    department: 'Safety & Security',
    identifier: 'SEC-MGR-01',
    phone: '+91 98450 55660',
    joinedAt: '2017-09-11',
    active: true,
    title: 'Chief Security Officer',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
  {
    id: 'u18',
    collegeId: 'c1',
    name: 'Ramesh Patil',
    email: 'ramesh.patil@campusfix.edu',
    password: 'manage123',
    role: 'management',
    departmentId: 'd6',
    departmentIds: ['d6'],
    department: 'Transport & Commute',
    identifier: 'TRN-MGR-01',
    phone: '+91 99010 33441',
    joinedAt: '2020-01-20',
    active: true,
    title: 'Transport Coordinator',
    preferences: { emailUpdates: false, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u19',
    collegeId: 'c2',
    name: 'Nisha Rao',
    email: 'nisha.rao@campus.edu',
    password: 'demo123',
    role: 'student',
    departmentId: 'd11',
    department: 'Business Administration',
    identifier: 'BA23B8011',
    phone: '+91 98200 44118',
    joinedAt: '2023-08-01',
    active: true,
    title: 'BBA Â· 2nd year',
    preferences: { emailUpdates: true, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u20',
    collegeId: 'c2',
    name: 'Aditya Menon',
    email: 'aditya.menon@campus.edu',
    password: 'demo123',
    role: 'staff',
    departmentId: 'd12',
    department: 'Economics & Finance',
    identifier: 'FAC-ECF-041',
    phone: '+91 98450 77002',
    joinedAt: '2019-07-15',
    active: true,
    title: 'Assistant Professor',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
  {
    id: 'u21',
    collegeId: 'c3',
    name: 'Rehan Ali',
    email: 'rehan.ali@campus.edu',
    password: 'demo123',
    role: 'student',
    departmentId: 'd16',
    department: 'Design & Visual Communication',
    identifier: 'DV23B9007',
    phone: '+91 99870 11223',
    joinedAt: '2023-08-01',
    active: true,
    title: 'B.Des Visual Communication Â· 2nd year',
    preferences: { emailUpdates: true, inApp: true, digest: 'weekly' },
  },
  {
    id: 'u22',
    collegeId: 'c2',
    name: 'Tara Bose',
    email: 'tara.bose@campusfix.edu',
    password: 'manage123',
    role: 'management',
    departmentId: 'd9',
    departmentIds: ['d9', 'd10'],
    department: 'Academic Affairs',
    identifier: 'ACA-MGR-04',
    phone: '+91 98111 55008',
    joinedAt: '2020-04-06',
    active: true,
    title: 'Business School Operations Lead',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
  {
    id: 'u23',
    collegeId: 'c3',
    name: 'Arvind Nair',
    email: 'arvind.nair@campusfix.edu',
    password: 'manage123',
    role: 'management',
    departmentId: 'd14',
    departmentIds: ['d14', 'd15', 'd18'],
    department: 'Design Studios & Facilities',
    identifier: 'DSF-MGR-01',
    phone: '+91 99001 22334',
    joinedAt: '2021-01-11',
    active: true,
    title: 'Design Campus Operations Manager',
    preferences: { emailUpdates: true, inApp: true, digest: 'daily' },
  },
]

const submissionSeeds = [
  {
    key: 's1',
    type: 'complaint',
    title: 'Wi-Fi drops repeatedly in Block C computer lab',
    description:
      'The campus Wi-Fi in the Block C computer lab disconnects every 10â€“15 minutes. It interrupts online assessments and makes it difficult to submit lab work. The issue happens across all 32 machines and started after the network maintenance last week.',
    category: 'Wi-Fi & network',
    departmentId: 'd2',
    priority: 'high',
    status: 'in_progress',
    submittedById: 'u5',
    daysAgo: 2,
    assignee: 'Sanjay Kulkarni',
    messages: [
      {
        from: 'dept',
        text: 'Thanks for the detailed report, Ananya. We reproduced the dropouts this morning and traced them to a failing access point. A replacement has been ordered and we are running a temporary wired fallback for the lab.',
        hoursAgo: 9,
      },
      {
        from: 'dept',
        text: 'Internal: vendor ticket #IT-4821 raised. Replacement AP expected Thursday.',
        hoursAgo: 8,
        internal: true,
      },
    ],
  },
  {
    key: 's2',
    type: 'complaint',
    title: 'Hostel mess menu lacks vegetarian protein options',
    description:
      'The dinner menu at the North Hostel mess has very limited vegetarian protein options. Most days it is only dal and rice, while the non-vegetarian counter has several choices. A few balanced vegetarian options such as paneer, soya or legumes would make a real difference for residents.',
    category: 'Menu & options',
    departmentId: 'd5',
    priority: 'medium',
    status: 'under_review',
    submittedById: 'u6',
    daysAgo: 1.2,
  },
  {
    key: 's3',
    type: 'suggestion',
    title: 'Add more charging points in the Central Library',
    description:
      'The reading room on the first floor only has four working power sockets for around sixty seats. Students often sit on the floor near the walls to charge laptops. Adding charging strips to each reading table would make the space far more usable, especially during exam weeks.',
    category: 'Electrical & lighting',
    departmentId: 'd1',
    priority: 'low',
    status: 'pending',
    submittedById: 'u7',
    daysAgo: 0.3,
  },
  {
    key: 's4',
    type: 'complaint',
    title: 'Broken streetlights near North Gate pose a safety risk',
    description:
      'Three streetlights along the path from North Gate to the girlsâ€™ hostel have been out for over a week. The stretch is completely dark after 7 pm and feels unsafe for students walking back from evening classes. Please treat this as a priority.',
    category: 'Lighting & access',
    departmentId: 'd7',
    priority: 'urgent',
    status: 'accepted',
    submittedById: 'u8',
    daysAgo: 4,
    assignee: 'Kiran Rao',
    messages: [
      {
        from: 'dept',
        text: 'Thank you for flagging this. We have inspected the stretch and escalated it to the electrical contractor. Temporary lighting will be placed tonight while the permanent repair is scheduled.',
        hoursAgo: 30,
      },
    ],
  },
  {
    key: 's5',
    type: 'complaint',
    title: 'Attendance portal shows incorrect percentage',
    description:
      'My attendance on the student portal shows 68% even though I have attended almost every class this semester. Several classmates have the same problem. The subject-wise breakdown also seems to be missing two weeks of data after the portal update.',
    category: 'Student portal & LMS',
    departmentId: 'd2',
    priority: 'high',
    status: 'resolved',
    submittedById: 'u1',
    daysAgo: 12,
    assignee: 'Sanjay Kulkarni',
    resolutionNote:
      'The attendance sync job was corrected and all affected records were recalculated. Your portal now reflects the updated percentage. Please refresh once and raise a new request if anything still looks off.',
    messages: [
      {
        from: 'dept',
        text: 'We have identified a failed sync between the biometric readers and the portal. A full recalculation is running today.',
        hoursAgo: 120,
      },
      {
        from: 'dept',
        text: 'Your attendance has been corrected to 91%. Thanks for your patience, Aarav.',
        hoursAgo: 72,
      },
      {
        from: 'user',
        text: 'Confirmed, it shows the right numbers now. Thank you for the quick fix!',
        hoursAgo: 60,
      },
    ],
    rating: { score: 5, comment: 'Fast response and a clear explanation.', hoursAgo: 58 },
  },
  {
    key: 's6',
    type: 'complaint',
    title: 'Projector in Lecture Hall 2 flickers during presentations',
    description:
      'The ceiling projector in Lecture Hall 2 flickers every few minutes, which makes slides difficult to read during lectures. It has been happening for about two weeks and affects both HDMI and wireless casting. A quick inspection would be appreciated.',
    category: 'Classroom equipment',
    departmentId: 'd1',
    priority: 'medium',
    status: 'info_requested',
    submittedById: 'u2',
    daysAgo: 3,
    assignee: 'Vikram Rao',
    infoRequest:
      'Could you confirm which projector input you are using and share a short video of the flicker? This will help us decide whether the lamp or the HDMI port needs replacement.',
    messages: [
      {
        from: 'dept',
        text: 'We have checked the power connection and it looks stable. Could you share a short video of the flicker and confirm whether it happens on both HDMI and wireless casting?',
        hoursAgo: 26,
      },
    ],
  },
  {
    key: 's7',
    type: 'complaint',
    title: 'Improve ventilation in the chemistry lab',
    description:
      'The chemistry lab on the second floor gets very stuffy during afternoon practicals. The exhaust fans are noisy and only one seems to be pulling air. It becomes difficult to work comfortably, especially when reagents are in use.',
    category: 'HVAC & ventilation',
    departmentId: 'd1',
    priority: 'medium',
    status: 'resolved',
    submittedById: 'u9',
    daysAgo: 18,
    assignee: 'Vikram Rao',
    resolutionNote:
      'Two exhaust fans were serviced and the ducting was cleaned. Airflow was tested with the safety team and now meets the required exchange rate.',
    messages: [
      {
        from: 'dept',
        text: 'The maintenance team serviced both exhaust units today. Please let us know if the airflow still feels inadequate during your next practical.',
        hoursAgo: 180,
      },
    ],
    rating: { score: 4, comment: 'Much better now, though the fans are still a little loud.', hoursAgo: 170 },
  },
  {
    key: 's8',
    type: 'complaint',
    title: 'Request to reschedule end-semester exam due to festival',
    description:
      'The end-semester exam for Mechanical Systems is scheduled on the same day as the city festival. Many students travel home for the festival and will find it difficult to attend. We request the examination cell to consider an alternate date.',
    category: 'Examinations',
    departmentId: 'd4',
    priority: 'medium',
    status: 'rejected',
    submittedById: 'u10',
    daysAgo: 9,
    assignee: 'Dr. Neha Joshi',
    rejectionReason:
      'Examination dates are finalised by the academic council and cannot be moved for individual requests. Students who face a genuine travel conflict may apply for a makeup examination through the examination cell with supporting documents.',
    messages: [
      {
        from: 'dept',
        text: 'Thank you for raising this. The examination schedule is set centrally; however, the makeup examination option is available through the examination cell for documented conflicts.',
        hoursAgo: 160,
      },
    ],
  },
  {
    key: 's9',
    type: 'suggestion',
    title: 'Add more cycles to the campus bike-share',
    description:
      'The bike-share stand near the library usually runs out of cycles by 9 am. Adding ten more cycles and a second docking point near the sports complex would make it easier to move between classes without waiting.',
    category: 'Campus commute',
    departmentId: 'd6',
    priority: 'low',
    status: 'pending',
    submittedById: 'u10',
    daysAgo: 2.2,
  },
  {
    key: 's10',
    type: 'complaint',
    title: 'Water cooler on the 3rd floor is not working',
    description:
      'The water cooler outside the staff room on the third floor of the Main Block has not been working since Monday. Staff and students are walking to the ground floor for water. A repair or a temporary dispenser would help.',
    category: 'Plumbing & water',
    departmentId: 'd1',
    priority: 'medium',
    status: 'in_progress',
    submittedById: 'u11',
    daysAgo: 5,
    assignee: 'Vikram Rao',
    messages: [
      {
        from: 'dept',
        text: 'The compressor has failed and a replacement unit is on the way. We have placed a temporary water dispenser near the staff room in the meantime.',
        hoursAgo: 40,
      },
    ],
  },
  {
    key: 's11',
    type: 'complaint',
    title: 'Cafeteria pricing inconsistent between counters',
    description:
      'The same sandwich is priced differently at the main counter and the express counter. The menu board is also outdated, so students only find out at billing. Please standardise the prices and update the display.',
    category: 'Pricing & billing',
    departmentId: 'd5',
    priority: 'medium',
    status: 'under_review',
    submittedById: 'u12',
    daysAgo: 0.8,
  },
  {
    key: 's12',
    type: 'feedback',
    title: 'Peer tutoring programme made a real difference',
    description:
      'I wanted to share positive feedback about the peer tutoring programme introduced this semester. The weekly sessions helped me rebuild confidence in mathematics, and the tutors were patient and well prepared. Please continue and expand it to other subjects.',
    category: 'Academic support',
    departmentId: 'd4',
    priority: 'low',
    status: 'closed',
    submittedById: 'u1',
    daysAgo: 25,
    assignee: 'Dr. Neha Joshi',
    resolutionNote:
      'Thank you for the thoughtful feedback. We have shared this with the academic support team and will consider expanding the programme next semester.',
    messages: [
      {
        from: 'dept',
        text: 'This is wonderful to hear, Aarav. We have shared your note with the tutors and the programme coordinator.',
        hoursAgo: 500,
      },
    ],
    rating: { score: 5, comment: 'A genuinely supportive programme.', hoursAgo: 490 },
  },
  {
    key: 's13',
    type: 'complaint',
    title: 'Bus route 4 consistently late in the evening',
    description:
      'The 6:30 pm shuttle on route 4 has been arriving 20â€“25 minutes late for the past two weeks. Students who rely on it for evening labs often miss their connecting transport. Could the schedule be reviewed or an additional bus be added?',
    category: 'Bus routes & timings',
    departmentId: 'd6',
    priority: 'high',
    status: 'accepted',
    submittedById: 'u5',
    daysAgo: 8,
    assignee: 'Ramesh Patil',
    messages: [
      {
        from: 'dept',
        text: 'We are reviewing the evening schedule and driver rosters. A revised departure plan for route 4 will be shared by Friday.',
        hoursAgo: 100,
      },
    ],
  },
  {
    key: 's14',
    type: 'suggestion',
    title: 'Need a gender-neutral washroom in Main Block',
    description:
      'There is currently no gender-neutral washroom in the Main Block. A clearly signposted, accessible option near the ground-floor atrium would make the campus more inclusive for LGBTQ+ students, visiting guests and caregivers.',
    category: 'Inclusion & accessibility',
    departmentId: 'd8',
    priority: 'medium',
    status: 'pending',
    submittedById: 'u7',
    daysAgo: 3.4,
  },
  {
    key: 's15',
    type: 'complaint',
    title: 'Physics lab equipment needs calibration',
    description:
      'The Vernier callipers and digital balances in the first-year physics lab are giving inconsistent readings. Our batch lost almost half a practical session trying to zero the instruments. A calibration check before the next lab cycle would help.',
    category: 'Laboratories',
    departmentId: 'd4',
    priority: 'high',
    status: 'resolved',
    submittedById: 'u6',
    daysAgo: 20,
    assignee: 'Dr. Neha Joshi',
    resolutionNote:
      'The lab technician recalibrated all balances and callipers, and replaced two faulty instruments. A calibration log is now maintained for every practical cycle.',
    messages: [
      {
        from: 'dept',
        text: 'All instruments have been recalibrated and two faulty balances replaced. Please ask the lab technician for the updated calibration log if needed.',
        hoursAgo: 220,
      },
    ],
    rating: { score: 4, comment: 'Readings are consistent again.', hoursAgo: 210 },
  },
  {
    key: 's16',
    type: 'complaint',
    title: 'Ragging concerns in the hostel common room',
    description:
      'A group of senior residents has been pressuring first-years in the hostel common room during late hours. It has created an uncomfortable environment. I am submitting this anonymously and request a discreet inquiry.',
    category: 'Harassment & safety',
    departmentId: 'd7',
    priority: 'urgent',
    status: 'under_review',
    submittedById: 'u9',
    daysAgo: 0.4,
    anonymous: true,
  },
  {
    key: 's17',
    type: 'complaint',
    title: 'Library Wi-Fi login loop after password reset',
    description:
      'After resetting my campus password, the library Wi-Fi keeps redirecting me to the login page. My credentials work on other networks. This has been happening for three days and I have a submission deadline coming up.',
    category: 'Wi-Fi & network',
    departmentId: 'd2',
    priority: 'medium',
    status: 'closed',
    submittedById: 'u8',
    daysAgo: 30,
    assignee: 'Sanjay Kulkarni',
    resolutionNote:
      'The stale session was cleared from the authentication server and the library access point profile was refreshed. Login is working normally now.',
    messages: [
      {
        from: 'dept',
        text: 'We cleared the stale session tied to your old password. Please forget the network on your device and sign in again.',
        hoursAgo: 660,
      },
      {
        from: 'user',
        text: 'That worked. Thank you!',
        hoursAgo: 640,
      },
    ],
    rating: { score: 5, comment: 'Resolved in a day.', hoursAgo: 630 },
  },
  {
    key: 's18',
    type: 'suggestion',
    title: 'Water refill stations near the sports complex',
    description:
      'There is no drinking water point near the sports complex, and students training in the evening have to walk back to the main block. Installing two refill stations would reduce single-use plastic and make the facility safer in hot weather.',
    category: 'Plumbing & water',
    departmentId: 'd1',
    priority: 'low',
    status: 'accepted',
    submittedById: 'u10',
    daysAgo: 6,
    assignee: 'Vikram Rao',
  },
  {
    key: 's19',
    type: 'feedback',
    title: 'Cafeteria hygiene has visibly improved',
    description:
      'The dining hall has been noticeably cleaner this semester. Tables are wiped regularly, the serving staff wear gloves, and the hand-wash station is always stocked. Thank you for taking previous feedback seriously.',
    category: 'Hygiene',
    departmentId: 'd5',
    priority: 'low',
    status: 'closed',
    submittedById: 'u5',
    daysAgo: 15,
    assignee: 'Joseph Mathew',
    resolutionNote:
      'Thank you for noticing the changes. The housekeeping checklist and daily hygiene audit will continue.',
    rating: { score: 5, comment: 'Please keep it up.', hoursAgo: 300 },
  },
  {
    key: 's20',
    type: 'suggestion',
    title: 'Open study spaces during exam week',
    description:
      'The library fills up quickly during exams, leaving many students without a quiet place to study. Opening two seminar halls as silent study spaces from 8 pm to midnight during exam week would be a low-cost, high-impact improvement.',
    category: 'Events & activities',
    departmentId: 'd8',
    priority: 'medium',
    status: 'under_review',
    submittedById: 'u11',
    daysAgo: 2.6,
  },
  {
    key: 's21',
    type: 'complaint',
    title: 'Exam timetable clash between two core papers',
    description:
      'Two of our core papers, Corporate Finance and Business Analytics, are scheduled in the same slot next month. Around forty students in the second year are affected. Could the examination cell review the timetable and provide an alternative slot for one of the papers?',
    category: 'Examinations',
    departmentId: 'd9',
    priority: 'high',
    status: 'under_review',
    submittedById: 'u19',
    daysAgo: 1.5,
    assignee: 'Tara Bose',
    messages: [
      {
        from: 'dept',
        text: 'Thank you for flagging this, Nisha. We are checking the room and invigilation plan and will confirm a revised slot by the end of the week.',
        hoursAgo: 20,
      },
    ],
  },
  {
    key: 's22',
    type: 'feedback',
    title: 'Cafeteria menu has improved this semester',
    description:
      'The Central Campus cafeteria has clearly improved. There are more vegetarian options, the salad counter is refreshed more often, and the staff have been helpful with allergen questions. Please keep the new menu rotation going.',
    category: 'Food quality',
    departmentId: 'd10',
    priority: 'low',
    status: 'closed',
    submittedById: 'u20',
    daysAgo: 9,
    assignee: 'Tara Bose',
    resolutionNote:
      'Thank you for the positive feedback. The menu rotation and allergen labelling will continue, and we have shared your note with the dining team.',
    messages: [
      {
        from: 'dept',
        text: 'This is great to hear, Aditya. We have shared your feedback with the cafeteria team and will keep the new menu rotation in place.',
        hoursAgo: 150,
      },
    ],
    rating: { score: 5, comment: 'A noticeable improvement for everyone.', hoursAgo: 140 },
  },
  {
    key: 's23',
    type: 'suggestion',
    title: 'Add more storage for design materials in Studio 2',
    description:
      'Studio 2 has no lockable storage for model-making materials, so students leave boards and tools on the floor between sessions. Adding a bank of shallow lockers along the back wall would protect work and make the studio safer to move around.',
    category: 'Studio equipment',
    departmentId: 'd14',
    priority: 'medium',
    status: 'pending',
    submittedById: 'u21',
    daysAgo: 0.6,
  },
  {
    key: 's24',
    type: 'complaint',
    title: 'Studio lights flicker during evening critique sessions',
    description:
      'The overhead lights in Studio 2 flicker for several minutes at a time during evening critiques. It is distracting during presentations and makes it difficult to photograph work. The issue seems worse on the side nearest the windows.',
    category: 'Lighting',
    departmentId: 'd14',
    priority: 'high',
    status: 'in_progress',
    submittedById: 'u21',
    daysAgo: 3,
    assignee: 'Arvind Nair',
    messages: [
      {
        from: 'dept',
        text: 'We have inspected the circuit and found a loose driver in one of the light panels. A replacement is being arranged and a temporary lamp has been placed in the studio.',
        hoursAgo: 30,
      },
    ],
  },
]

const stageLabels = {
  created: 'Submission created',
  review: 'Review started',
  info: 'Additional information requested',
  accept: 'Submission accepted',
  assign: 'Assigned to a department',
  progress: 'Work in progress',
  resolve: 'Marked as resolved',
  close: 'Case closed',
  reject: 'Submission rejected',
}

const stageKeysByStatus = {
  pending: ['created'],
  under_review: ['created', 'review'],
  info_requested: ['created', 'review', 'info'],
  accepted: ['created', 'review', 'accept', 'assign'],
  in_progress: ['created', 'review', 'accept', 'assign', 'progress'],
  resolved: ['created', 'review', 'accept', 'assign', 'progress', 'resolve'],
  closed: ['created', 'review', 'accept', 'assign', 'progress', 'resolve', 'close'],
  rejected: ['created', 'review', 'reject'],
}

// Type-specific demo content keeps the seeded workspace realistic without
// changing the original submission records.
const demoTypeFields = {
  s1: { location: 'Block C computer lab, Engineering Block' },
  s2: { location: 'North Hostel mess' },
  s4: { location: 'Path from North Gate to the girlsâ€™ hostel' },
  s5: { location: 'Student portal (online)' },
  s6: { location: 'Lecture Hall 2, Main Block' },
  s7: { location: 'Chemistry lab, second floor, Science Block' },
  s8: { location: 'Examination cell (online request)' },
  s10: { location: 'Third floor, Main Block staff room' },
  s11: { location: 'Central cafeteria counters' },
  s13: { location: 'Route 4 evening shuttle' },
  s15: { location: 'First-year physics lab' },
  s16: { location: 'North Hostel common room' },
  s17: { location: 'Central Library' },
  s21: { location: 'Examination cell (online request)' },
  s24: { location: 'Studio 2, Design Block' },
  s12: { service: 'Peer tutoring programme', experienceRating: 5 },
  s19: { service: 'Central dining hall', experienceRating: 5 },
  s22: { service: 'Central Campus cafeteria', experienceRating: 5 },
  s3: {
    proposedSolution:
      'Install charging strips with USB-C and standard sockets at each reading table, starting with the first-floor reading room.',
    expectedBenefits:
      'Students can study longer without leaving their seats, and the library can support exam-week demand without adding furniture.',
  },
  s9: {
    proposedSolution:
      'Add ten cycles and a second docking station near the sports complex, using the same app-based unlock system.',
    expectedBenefits:
      'Shorter queues at peak times, fewer missed classes and less pressure on campus shuttles.',
  },
  s14: {
    proposedSolution:
      'Convert the unused ground-floor washroom near the atrium into a clearly signposted, accessible gender-neutral facility.',
    expectedBenefits:
      'A more inclusive campus for LGBTQ+ students, guests and caregivers, with minimal renovation cost.',
  },
  s18: {
    proposedSolution:
      'Install two filtered water refill stations beside the sports complex changing rooms.',
    expectedBenefits:
      'Hydration access during evening training, less single-use plastic and fewer trips back to the main block.',
  },
  s20: {
    proposedSolution:
      'Open two seminar halls as silent study spaces from 8 pm to midnight during exam week, with student monitors.',
    expectedBenefits:
      'More quiet study capacity during peak demand at low operational cost.',
  },
  s23: {
    proposedSolution:
      'Install a bank of shallow lockable lockers along the back wall of Studio 2.',
    expectedBenefits:
      'Students can store materials safely, walkways stay clear and shared equipment is less likely to be damaged.',
  },
}

function buildSubmission(seed, index, now) {
  const submitter = users.find((user) => user.id === seed.submittedById)
  const department = departments.find((dept) => dept.id === seed.departmentId)
  const assigneeName = seed.assignee || department.headName
  const createdAt = now - seed.daysAgo * DAY
  const stageKeys = stageKeysByStatus[seed.status] || ['created']
  const submitterLabel = seed.anonymous ? 'Anonymous submitter' : submitter.name

  const descriptions = {
    created: `${submitterLabel} submitted this ${seed.type}.`,
    review: `${department.name} began reviewing the submission.`,
    info: `Additional information requested: ${seed.infoRequest || 'more details are needed to proceed.'}`,
    accept: `Submission accepted by ${department.name} and queued for action.`,
    assign: `Assigned to ${assigneeName} for follow-up.`,
    progress: 'Work is underway. The team is actively investigating and will post updates here.',
    resolve: seed.resolutionNote
      ? `Marked as resolved â€” ${seed.resolutionNote}`
      : 'The issue was marked as resolved by the department.',
    close: 'Case closed after the resolution was confirmed.',
    reject: `Submission rejected â€” ${seed.rejectionReason || 'it did not meet the acceptance criteria.'}`,
  }

  const actorByStage = {
    created: submitterLabel,
    review: department.headName,
    info: department.headName,
    accept: department.headName,
    assign: department.headName,
    progress: assigneeName,
    resolve: assigneeName,
    close: 'CampusFix system',
    reject: department.headName,
  }

  const timeline = stageKeys.map((key, stageIndex) => {
    const at =
      stageKeys.length === 1
        ? createdAt
        : createdAt + ((now - createdAt) * 0.82 * stageIndex) / (stageKeys.length - 1)
    return {
      id: `${seed.key}-tl-${stageIndex}`,
      type: key,
      title: stageLabels[key],
      description: descriptions[key],
      actorName: actorByStage[key],
      at: new Date(at).toISOString(),
      internal: false,
    }
  })

  const messages = (seed.messages || []).map((message, messageIndex) => {
    const isDept = message.from === 'dept'
    const at = Math.max(
      createdAt + (messageIndex + 1) * 30 * 60 * 1000,
      now - (message.hoursAgo ?? 12) * HOUR,
    )
    return {
      id: `${seed.key}-msg-${messageIndex}`,
      authorId: isDept ? department.headUserId || `dept-${department.id}` : submitter.id,
      authorName: isDept ? assigneeName : submitterLabel,
      authorRole: isDept ? 'management' : submitter.role,
      message: message.text,
      internal: Boolean(message.internal),
      at: new Date(at).toISOString(),
    }
  })

  messages.forEach((message, messageIndex) => {
    timeline.push({
      id: `${seed.key}-tl-msg-${messageIndex}`,
      type: message.internal ? 'note' : 'response',
      title: message.internal ? 'Internal note added' : 'Response added',
      description: message.internal ? message.message : message.message,
      actorName: message.authorName,
      at: message.at,
      internal: message.internal,
    })
  })

  const resolveEvent = timeline.find((event) => event.type === 'resolve')
  const closeEvent = timeline.find((event) => event.type === 'close')
  const rating = seed.rating
    ? {
        score: seed.rating.score,
        comment: seed.rating.comment,
        at: new Date(
          Math.min(now - 5 * 60 * 1000, now - (seed.rating.hoursAgo ?? 24) * HOUR),
        ).toISOString(),
      }
    : null

  if (rating) {
    timeline.push({
      id: `${seed.key}-tl-rating`,
      type: 'rating',
      title: 'Resolution rated',
      description: `${submitterLabel} rated the resolution ${rating.score} out of 5.${
        rating.comment ? ` â€œ${rating.comment}â€` : ''
      }`,
      actorName: submitterLabel,
      at: rating.at,
      internal: false,
    })
  }

  timeline.sort((a, b) => new Date(a.at) - new Date(b.at))
  const updatedAt = timeline[timeline.length - 1]?.at || new Date(createdAt).toISOString()
  const typeFields = demoTypeFields[seed.key] || {}

  return {
    id: `sub-${seed.key}`,
    ref: `CF-${new Date(now).getFullYear()}-${1042 - index}`,
    type: seed.type,
    title: seed.title,
    description: seed.description,
    category: seed.category,
    departmentId: seed.departmentId,
    collegeId: department.collegeId,
    priority: seed.priority,
    status: seed.status,
    submittedById: seed.submittedById,
    anonymous: Boolean(seed.anonymous),
    attachments: seed.attachments || [],
    location: typeFields.location || '',
    service: typeFields.service || '',
    experienceRating: typeFields.experienceRating || null,
    proposedSolution: typeFields.proposedSolution || '',
    expectedBenefits: typeFields.expectedBenefits || '',
    assignedTo: ['accepted', 'in_progress', 'resolved', 'closed', 'rejected'].includes(seed.status)
      ? {
          name: assigneeName,
          role: 'Department assignee',
          departmentId: seed.departmentId,
        }
      : null,
    createdAt: new Date(createdAt).toISOString(),
    updatedAt,
    infoRequest: seed.infoRequest || '',
    rejectionReason: seed.rejectionReason || '',
    resolutionNote: seed.resolutionNote || '',
    resolvedAt: resolveEvent?.at || null,
    closedAt: closeEvent?.at || (seed.status === 'rejected' ? updatedAt : null),
    rating,
    messages,
    timeline,
  }
}

function buildNotifications(submissions, now) {
  const notifications = []

  const managementRecipientsFor = (submission) =>
    users
      .filter((user) => {
        if (!user.active || !['admin', 'management'].includes(user.role)) return false
        const authorizedColleges = user.collegeIds?.length ? user.collegeIds : [user.collegeId]
        if (!authorizedColleges.includes(submission.collegeId)) return false
        if (user.role === 'admin') return true
        return (user.departmentIds || []).includes(submission.departmentId)
      })
      .map((user) => user.id)

  const userNotificationTitle = {
    under_review: 'Your submission is under review',
    info_requested: 'More information needed',
    accepted: 'Your submission was accepted',
    in_progress: 'Progress update on your submission',
    resolved: 'Your issue has been resolved',
    closed: 'Your case has been closed',
    rejected: 'An update on your submission',
  }

  submissions.forEach((submission, index) => {
    if (submission.status === 'pending') return
    const event = [...submission.timeline]
      .reverse()
      .find((item) => !item.internal && item.type !== 'created' && item.type !== 'rating')
    if (!event) return
    notifications.push({
      id: `n-user-${submission.id}`,
      userId: submission.submittedById,
      title: userNotificationTitle[submission.status] || 'Submission update',
      message: `${submission.ref} Â· ${submission.title}`,
      detail: event.description,
      at: event.at,
      read: index % 3 === 0,
      submissionId: submission.id,
      kind: submission.status === 'info_requested' ? 'action' : 'status',
    })
  })

  submissions
    .filter((submission) => ['pending', 'under_review', 'info_requested'].includes(submission.status))
    .slice(0, 10)
    .forEach((submission, index) => {
      managementRecipientsFor(submission).forEach((userId) => {
        notifications.push({
          id: `n-admin-${userId}-${submission.id}`,
          userId,
          title:
            submission.status === 'pending'
              ? `New ${submission.type} awaiting review`
              : submission.status === 'info_requested'
                ? 'Additional information requested'
                : 'Submission awaiting decision',
          message: `${submission.ref} Â· ${submission.title}`,
          detail: `From ${submission.anonymous ? 'an anonymous submitter' : users.find((user) => user.id === submission.submittedById)?.name} Â· ${departments.find((dept) => dept.id === submission.departmentId)?.name}`,
          at: submission.updatedAt,
          read: index > 4,
          submissionId: submission.id,
          kind: 'inbox',
        })
      })
    })

  notifications.push({
    id: 'n-system-welcome',
    userId: 'u3',
    title: 'Weekly operations summary is ready',
    message: '12 submissions were resolved this week across 5 departments.',
    detail: 'Open Analytics to review resolution performance and open workload.',
    at: new Date(now - 5 * HOUR).toISOString(),
    read: false,
    submissionId: null,
    kind: 'system',
  })

  return notifications.sort((a, b) => new Date(b.at) - new Date(a.at))
}

export function createSeedDatabase() {
  const now = Date.now()
  const submissions = submissionSeeds
    .map((seed, index) => buildSubmission(seed, index, now))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return {
    version: DB_VERSION,
    createdAt: new Date(now).toISOString(),
    settings: {
      campusName: 'Meridian University',
      academicYear: '2026â€“27',
      supportEmail: 'help@campusfix.edu',
      autoCloseDays: 7,
    },
    users,
    colleges,
    departments,
    submissions,
    notifications: buildNotifications(submissions, now),
  }
}

