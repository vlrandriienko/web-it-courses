import fs from 'node:fs';

const categories = [
  { id: 'frontend', name: 'Frontend' },
  { id: 'backend', name: 'Backend' },
  { id: 'ui-ux', name: 'UI/UX Design' },
  { id: 'data-science', name: 'Data Science' }
];

const instructors = [
  { id: 1, name: 'Emma Wilson', role: 'Frontend Developer & Instructor', bio: 'Frontend developer with 7+ years of experience building modern web applications.' },
  { id: 2, name: 'Olivia Brown', role: 'Lead Product Designer', bio: 'Design systems specialist and UX researcher with 8 years in digital products.' },
  { id: 3, name: 'Daniel Lee', role: 'Data Scientist & ML Engineer', bio: 'Python and machine learning practitioner focused on applied analytics.' },
  { id: 4, name: 'James Carter', role: 'Backend Architect', bio: 'Distributed systems engineer specializing in Node.js, APIs, and databases.' },
  { id: 5, name: 'Sophia Miller', role: 'JavaScript Educator', bio: 'Full-stack developer and mentor passionate about clean JavaScript.' },
  { id: 6, name: 'Alex Morgan', role: 'Design Systems Lead', bio: 'UI architect helping product teams scale component libraries.' }
];

const outcomesByCategory = {
  Frontend: [
    'Build responsive layouts',
    'Structure pages with HTML & CSS',
    'Add interactivity with JavaScript',
    'Work with APIs and real-world data'
  ],
  'UI/UX Design': [
    'Create wireframes and user flows',
    'Build scalable Figma component libraries',
    'Apply typography and color systems',
    'Conduct usability testing'
  ],
  'Data Science': [
    'Clean and analyze datasets with Python',
    'Build visualizations with Pandas & Matplotlib',
    'Train introductory ML models',
    'Evaluate model accuracy on real data'
  ],
  Backend: [
    'Design RESTful API endpoints',
    'Work with relational and NoSQL databases',
    'Implement authentication and validation',
    'Deploy and monitor server applications'
  ]
};

const levels = ['beginner', 'intermediate', 'advanced'];

const baseCourses = [
  {
    title: 'Frontend Development',
    category: 'Frontend',
    instructorId: 1,
    level: 'beginner',
    rating: 4.8,
    durationWeeks: 12,
    price: 199,
    subtitle: 'Learn to build modern, responsive websites using HTML, CSS and JavaScript.',
    description: 'This course introduces the fundamentals of frontend development and teaches you how to create modern, responsive websites. You will work with HTML, CSS and JavaScript while building practical projects and developing skills you can apply in real-world development.'
  },
  {
    title: 'UI/UX Design Fundamentals',
    category: 'UI/UX Design',
    instructorId: 2,
    level: 'beginner',
    rating: 4.9,
    durationWeeks: 10,
    price: 179,
    subtitle: 'Master user-centered design principles, wireframing, and prototyping in Figma.',
    description: 'Learn how to design intuitive digital interfaces from user research to interactive prototypes.'
  },
  {
    title: 'Python for Data Science',
    category: 'Data Science',
    instructorId: 3,
    level: 'intermediate',
    rating: 4.7,
    durationWeeks: 14,
    price: 249,
    subtitle: 'Analyze real-world datasets and build predictive models using Python.',
    description: 'Hands-on introduction to data manipulation, statistical analysis, and machine learning workflows.'
  },
  {
    title: 'Backend Development',
    category: 'Backend',
    instructorId: 4,
    level: 'intermediate',
    rating: 4.8,
    durationWeeks: 12,
    price: 229,
    subtitle: 'Build fast, secure REST APIs and scalable server-side applications.',
    description: 'Cover Node.js architecture, database modeling, authentication, and API security best practices.'
  },
  {
    title: 'JavaScript Essentials',
    category: 'Frontend',
    instructorId: 5,
    level: 'beginner',
    rating: 4.6,
    durationWeeks: 8,
    price: 149,
    subtitle: 'Understand modern ES6+ syntax, asynchronous code, and DOM manipulation.',
    description: 'Build a solid foundation in JavaScript by creating interactive browser applications from scratch.'
  },
  {
    title: 'Advanced UI Design',
    category: 'UI/UX Design',
    instructorId: 6,
    level: 'advanced',
    rating: 4.9,
    durationWeeks: 10,
    price: 219,
    subtitle: 'Design multi-brand design systems, tokens, and accessible micro-interactions.',
    description: 'Take your UI craft to the next level with design tokens, auto-layout mastery, and developer handoff.'
  }
];

const courses = Array.from({ length: 32 }, (_, index) => {
  const id = index + 1;
  const template = baseCourses[index % baseCourses.length];
  const part = Math.floor(index / baseCourses.length) + 1;
  const level = index < baseCourses.length ? template.level : levels[index % levels.length];

  return {
    id,
    title: index < baseCourses.length ? template.title : `${template.title}: Part ${part}`,
    subtitle: template.subtitle,
    category: template.category,
    instructorId: template.instructorId,
    level,
    rating: index < baseCourses.length ? template.rating : Number((4.5 + (index % 5) * 0.1).toFixed(1)),
    durationWeeks: index < baseCourses.length ? template.durationWeeks : 6 + (index % 10),
    price: index < baseCourses.length ? template.price : 129 + (index % 6) * 25,
    likes: 20 + index * 3,
    publishedAt: `2026-${index < 15 ? '01' : '02'}-${String((index % 28) + 1).padStart(2, '0')}`,
    description: template.description,
    outcomes: outcomesByCategory[template.category]
  };
});

const reviewTemplates = [
  { author: 'Sarah Johnson', rating: 5, text: 'Clear explanations and practical projects. A great course for beginners.' },
  { author: 'Michael Brown', rating: 5, text: 'I finally understand how all the core tools work together in real projects.' },
  { author: 'Emily Davis', rating: 4, text: 'Good course with useful examples and clear structure throughout all modules.' }
];

const reviews = courses.flatMap((course, cIndex) =>
  reviewTemplates.map((tpl, rIndex) => ({
    id: cIndex * 3 + rIndex + 1,
    courseId: course.id,
    author: tpl.author,
    rating: tpl.rating,
    text: tpl.text
  }))
);

const db = {
  courses,
  instructors,
  categories,
  reviews,
  enrollments: []
};

fs.writeFileSync('db.json', JSON.stringify(db, null, 2), 'utf-8');
console.log(`Generated db.json: ${courses.length} courses, ${reviews.length} reviews.`);