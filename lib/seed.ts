import { type Item, weekdays, prompts } from './model';
const pillars = [
  [
    'Running & endurance',
    'Complete a half marathon · 21.1 km',
    'Build a sustainable routine;Improve endurance;Complete a 5K;Complete a 10K;Prepare for the half marathon;Improve personal records;Protect recovery;Reduce injury risk',
  ],
  [
    'Professional pickleball',
    'Work toward the professional pickleball circuit',
    'Develop technique;Improve tactics;Find my competitive identity;Improve DUPR;Enter tournaments;Train with high-level players;Build fitness;Explore qualification opportunities;Develop mental resilience',
  ],
  [
    'Tizona AI Growth',
    'Build a profitable, scalable automation company',
    'Develop a premium offer;Acquire clients;Build automation infrastructure;Develop AI agents;Create case studies;Improve sales;Grow recurring revenue;Build a recognizable brand;Create internal systems',
  ],
  [
    'Tennis personal brand',
    'Share tennis and coaching life in New York on Instagram',
    'Teach technique and tactics;Document training and lifestyle;Create cinematic sports stories;Share reflections from coaching',
  ],
  [
    'Inner life & purpose',
    'Develop inner peace and emotional balance',
    'Meditate;Cultivate gratitude;Manage stress;Practice presence;Explore purpose;Understand emotions;Reduce digital distractions;Notice happiness;Enjoy rest;Live by my values;Strengthen relationships;Explore interests without monetizing them',
  ],
  [
    'Organization & discipline',
    'Build an intentional and sustainable routine',
    'Plan weeks;Manage my calendar;Reduce procrastination;Organize my space;Honor commitments;Manage time;Reduce phone use;Build morning and evening routines;Prioritize;Protect clarity',
  ],
  [
    'Communication & leadership',
    'Communicate clearly and confidently',
    'Practice spoken English;Improve pronunciation;Develop Spanish communication;Expand vocabulary;Structure thoughts;Practice persuasion;Develop arguments;Learn storytelling;Speak confidently in meetings;Lead others',
  ],
  [
    'Health & recovery',
    'Build a strong, healthy, functional body',
    'Develop strength;Improve mobility;Maintain nutrition;Improve sleep;Manage workload;Prevent injury;Make time for recovery',
  ],
  [
    'Financial freedom',
    'Build long-term financial stability',
    'Track income;Track expenses;Save consistently;Build emergency savings;Learn about investing;Diversify income;Separate personal and business finances',
  ],
  [
    'Lifestyle & relationships',
    'Enjoy meaningful experiences and relationships',
    'Nurture my relationship;See friends and family;Explore New York;Travel;Enjoy music;Discover jazz, hip-hop and Afro music;Try creative hobbies;Read books;Learn new skills;Meet people;Explore culture;Practice kindness;Contribute to others',
  ],
];
export const habits = [
  'Drink water',
  'Meditate for 5–10 minutes',
  '20 minutes without my phone',
  'Review daily priorities',
  'Organize my space',
  'Scheduled training',
  'Work on Tizona',
  'Practice English · 20 min',
  'Practice Spanish · 20 min',
  'Read',
  'Reflect on the day',
  'Practice gratitude',
  'Prepare tomorrow',
  'Reduce screen time',
  'Keep a steady bedtime',
];
export function seed(today: string): Item[] {
  const xs: Item[] = [
    {
      id: 'me',
      kind: 'settings',
      title: 'Ferran Calvo',
      zone: 'America/New_York',
      currency: 'USD',
      unit: 'km',
      posts: '2–3',
      targets: '3000, 5000, 10000, 20000',
      intention: 'Move with purpose. Leave room for joy.',
      theme: 'Light',
      art: 'Perform',
      reset: 'Sun',
    },
    {
      id: 'vision',
      kind: 'vision',
      title: 'Build a life worth living.',
      mission:
        'I want to become a disciplined, organized, healthy, thoughtful, ambitious, and emotionally balanced person.',
      aspirations:
        'I want to achieve a high level of athletic performance, build a successful company, develop my personal brand, communicate confidently, and enjoy meaningful relationships.',
      year: 'I want to discover a deeper sense of purpose, live according to my values, and enjoy the process without depending entirely on external achievements.',
      values:
        'Discipline, Consistency, Kindness, Humility, Integrity, Ambition, Freedom, Curiosity, Gratitude, Balance',
      quote: 'Live with intention.',
    },
  ];
  pillars.forEach(([title, goal, sub], i) => {
    xs.push(
      { kind: 'pillar', id: 'p' + i, title },
      {
        kind: 'goal',
        id: 'g' + i,
        title: goal,
        pillar: 'p' + i,
        level: 'Annual goal',
        date: '2027-01-01',
        until: '2027-12-31',
        status: 'Not started',
        measure: i === 0 ? 'Numeric' : 'Qualitative',
        target: i === 0 ? '21.1' : '',
        next: sub.split(';')[0],
      },
    );
    sub.split(';').forEach((title, j) =>
      xs.push({
        kind: 'goal',
        id: 'g' + i + '-' + j,
        title,
        parent: 'g' + i,
        pillar: 'p' + i,
        level: 'Quarterly objective',
        status: 'Not started',
        measure: 'Qualitative',
      }),
    );
  });
  habits.forEach((title, i) =>
    xs.push({
      kind: 'habit',
      id: 'h' + i,
      title,
      date: today,
      days: weekdays.join('|'),
      routine: i < 5 ? 'Morning' : i < 10 ? 'Day' : 'Evening',
      essential: i < 5 ? 'yes' : '',
    }),
  );
  prompts.forEach((title, i) => xs.push({ kind: 'prompt', id: 'prompt' + i, title }));
  [
    ['Plan a steady training week', 'Training', 'g0', '08:00'],
    ['Refine the Tizona offer', 'Business', 'g2', '11:00'],
    ['Outline a tennis coaching reel', 'Work', 'g3', '16:00'],
  ].forEach(([title, category, goal, time], i) =>
    xs.push({
      kind: 'task',
      id: 't' + i,
      title,
      category,
      goal,
      time,
      date: today,
      focus: today,
      priority: 'Important',
      suggestion: 'yes',
    }),
  );
  return xs;
}
