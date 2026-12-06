export const MOCK_USER = {
  _id: 'u1',
  name: 'Arjun',
  email: 'arjun@syncpad.io',
  color: 'bg-primary',
};

export const MOCK_USERS = [
  { _id: 'u1', name: 'Arjun', email: 'arjun@syncpad.io', color: 'bg-primary' },
  { _id: 'u2', name: 'Priya', email: 'priya@syncpad.io', color: 'bg-accent' },
  { _id: 'u3', name: 'Rahul', email: 'rahul@syncpad.io', color: 'bg-secondary' },
  { _id: 'u4', name: 'Sneha', email: 'sneha@syncpad.io', color: 'bg-success' },
  { _id: 'u5', name: 'Vikram', email: 'vikram@syncpad.io', color: 'bg-viewer' },
];

export const MOCK_ONLINE_USERS = [
  { userId: 'u2', name: 'Priya', color: 'bg-accent' },
  { userId: 'u3', name: 'Rahul', color: 'bg-secondary' },
  { userId: 'u4', name: 'Sneha', color: 'bg-viewer' },
];

export const MOCK_DOCUMENTS = [
  {
    _id: 'doc-1',
    title: 'Project Report Draft',
    owner: { _id: 'u1', name: 'Arjun', email: 'arjun@syncpad.io', color: 'bg-primary' },
    role: 'owner',
    updatedAtLabel: 'Edited 2 hours ago',
    collaborators: [
      { user: { _id: 'u2', name: 'Priya', email: 'priya@syncpad.io', color: 'bg-accent' }, role: 'editor' },
      { user: { _id: 'u3', name: 'Rahul', email: 'rahul@syncpad.io', color: 'bg-secondary' }, role: 'editor' },
      { user: { _id: 'u4', name: 'Sneha', email: 'sneha@syncpad.io', color: 'bg-success' }, role: 'viewer' },
    ],
    content: {
      ops: [
        { insert: '1. Executive Summary & Architecture' },
        { insert: '\n', attributes: { header: 2 } },
        {
          insert:
            'SYNCPAD uses real-time Delta sync over Socket.IO so multiple teammates can edit the same paragraph simultaneously without losing momentum.\n',
        },
        { insert: 'Key Deliverables for Sprint 5' },
        { insert: '\n', attributes: { header: 3 } },
        { insert: 'Finalize realtime presence avatar stack for active rooms.' },
        { insert: '\n', attributes: { list: 'bullet' } },
        { insert: 'Complete role-based access enforcement for Owner, Editor, and Viewer roles.' },
        { insert: '\n', attributes: { list: 'bullet' } },
        { insert: 'Keep auto-save responsive with clear status feedback.' },
        { insert: '\n', attributes: { list: 'bullet' } },
        {
          insert:
            '"Keep the writing canvas calm and uncluttered—let the borders and color blocks guide navigation, never distract from the words."',
        },
        { insert: '\n', attributes: { blockquote: true } },
      ],
    },
  },
  {
    _id: 'doc-2',
    title: 'Meeting Notes',
    owner: { _id: 'u2', name: 'Priya', email: 'priya@syncpad.io', color: 'bg-accent' },
    role: 'editor',
    updatedAtLabel: 'Edited 18 mins ago',
    collaborators: [
      { user: { _id: 'u1', name: 'Arjun', email: 'arjun@syncpad.io', color: 'bg-primary' }, role: 'editor' },
      { user: { _id: 'u3', name: 'Rahul', email: 'rahul@syncpad.io', color: 'bg-secondary' }, role: 'viewer' },
    ],
    content: {
      ops: [
        { insert: 'Weekly Sync — Agenda & Action Items' },
        { insert: '\n', attributes: { header: 2 } },
        { insert: 'Reviewed the neo-brutalist UI components and editor layout.\n' },
        { insert: 'Arjun to wire up the dashboard filters and share modal.' },
        { insert: '\n', attributes: { list: 'ordered' } },
        { insert: 'Priya to finalize copy for the onboarding flow.' },
        { insert: '\n', attributes: { list: 'ordered' } },
      ],
    },
  },
  {
    _id: 'doc-3',
    title: 'Hackathon Plan',
    owner: { _id: 'u1', name: 'Arjun', email: 'arjun@syncpad.io', color: 'bg-primary' },
    role: 'owner',
    updatedAtLabel: 'Edited yesterday',
    collaborators: [
      { user: { _id: 'u2', name: 'Priya', email: 'priya@syncpad.io', color: 'bg-accent' }, role: 'editor' },
      { user: { _id: 'u3', name: 'Rahul', email: 'rahul@syncpad.io', color: 'bg-secondary' }, role: 'editor' },
      { user: { _id: 'u4', name: 'Sneha', email: 'sneha@syncpad.io', color: 'bg-success' }, role: 'editor' },
    ],
    content: {
      ops: [
        { insert: '48-Hour Build Schedule' },
        { insert: '\n', attributes: { header: 2 } },
        { insert: 'Day 1: Core editor, document CRUD, and role permissions.\n' },
        { insert: 'Day 2: Live Socket.IO sync, presence badges, and demo polish.\n' },
      ],
    },
  },
  {
    _id: 'doc-4',
    title: 'Study Guide: DBMS',
    owner: { _id: 'u3', name: 'Rahul', email: 'rahul@syncpad.io', color: 'bg-secondary' },
    role: 'viewer',
    updatedAtLabel: 'Edited 3 days ago',
    collaborators: [
      { user: { _id: 'u1', name: 'Arjun', email: 'arjun@syncpad.io', color: 'bg-primary' }, role: 'viewer' },
    ],
    content: {
      ops: [
        { insert: 'Normalization & ACID Properties' },
        { insert: '\n', attributes: { header: 2 } },
        {
          insert:
            'Relational database normalization organizes attributes into tables to eliminate update anomalies and reduce redundant data storage across schemas.\n',
        },
        { insert: 'Normal Forms Quick Checklist' },
        { insert: '\n', attributes: { header: 3 } },
        { insert: '1NF: Every column holds atomic values with no repeating groups.' },
        { insert: '\n', attributes: { list: 'bullet' } },
        { insert: '2NF: Every non-key attribute is fully functionally dependent on the primary key.' },
        { insert: '\n', attributes: { list: 'bullet' } },
        { insert: '3NF: No transitive dependencies exist between non-key attributes.' },
        { insert: '\n', attributes: { list: 'bullet' } },
        {
          insert:
            '"Always check BCNF when a table has overlapping candidate keys—it prevents subtle insertion anomalies during concurrent transactions."',
        },
        { insert: '\n', attributes: { blockquote: true } },
      ],
    },
  },
  {
    _id: 'doc-5',
    title: 'Team Ideas',
    owner: { _id: 'u1', name: 'Arjun', email: 'arjun@syncpad.io', color: 'bg-primary' },
    role: 'owner',
    updatedAtLabel: 'Edited 5 days ago',
    collaborators: [
      { user: { _id: 'u2', name: 'Priya', email: 'priya@syncpad.io', color: 'bg-accent' }, role: 'editor' },
      { user: { _id: 'u3', name: 'Rahul', email: 'rahul@syncpad.io', color: 'bg-secondary' }, role: 'viewer' },
      { user: { _id: 'u4', name: 'Sneha', email: 'sneha@syncpad.io', color: 'bg-success' }, role: 'editor' },
    ],
    content: {
      ops: [
        { insert: 'Product Brainstorm' },
        { insert: '\n', attributes: { header: 2 } },
        { insert: 'Keep the UI playful with bold borders and clear color-coded roles.\n' },
      ],
    },
  },
  {
    _id: 'doc-6',
    title: 'Sprint 4 Retro',
    owner: { _id: 'u4', name: 'Sneha', email: 'sneha@syncpad.io', color: 'bg-success' },
    role: 'editor',
    updatedAtLabel: 'Edited 1 week ago',
    collaborators: [
      { user: { _id: 'u1', name: 'Arjun', email: 'arjun@syncpad.io', color: 'bg-primary' }, role: 'editor' },
      { user: { _id: 'u2', name: 'Priya', email: 'priya@syncpad.io', color: 'bg-accent' }, role: 'viewer' },
    ],
    content: {
      ops: [
        { insert: 'What Went Well' },
        { insert: '\n', attributes: { header: 2 } },
        { insert: 'All core endpoints tested cleanly ahead of schedule.\n' },
      ],
    },
  },
  {
    _id: 'doc-7',
    title: 'API Endpoint Checklist',
    owner: { _id: 'u1', name: 'Arjun', email: 'arjun@syncpad.io', color: 'bg-primary' },
    role: 'owner',
    updatedAtLabel: 'Edited 2 weeks ago',
    collaborators: [
      { user: { _id: 'u2', name: 'Priya', email: 'priya@syncpad.io', color: 'bg-accent' }, role: 'editor' },
    ],
    content: {
      ops: [
        { insert: 'REST Routes Overview' },
        { insert: '\n', attributes: { header: 2 } },
        { insert: 'POST /api/auth/login — returns JWT token' },
        { insert: '\n', attributes: { 'code-block': true } },
        { insert: 'GET /api/documents — lists owned and shared docs' },
        { insert: '\n', attributes: { 'code-block': true } },
      ],
    },
  },
  {
    _id: 'doc-8',
    title: 'Design System Notes',
    owner: { _id: 'u2', name: 'Priya', email: 'priya@syncpad.io', color: 'bg-accent' },
    role: 'viewer',
    updatedAtLabel: 'Edited 3 weeks ago',
    collaborators: [
      { user: { _id: 'u1', name: 'Arjun', email: 'arjun@syncpad.io', color: 'bg-primary' }, role: 'viewer' },
      { user: { _id: 'u4', name: 'Sneha', email: 'sneha@syncpad.io', color: 'bg-success' }, role: 'editor' },
    ],
    content: {
      ops: [
        { insert: 'SYNCPAD Neo-Brutalism Tokens' },
        { insert: '\n', attributes: { header: 2 } },
        { insert: '3px solid black borders everywhere with zero-blur offset shadows.\n' },
      ],
    },
  },
];
