export const areas = [
  "Adventure",
  "Career",
  "Travel",
  "Health",
  "Home",
  "Personal",
];
export const pictures = ["b", "h", "sea", "g", "home", "a"].map(
  (x) => "/" + x + ".jpg",
);
export const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(
  " ",
);
export const phases = [
  "Lay the foundation",
  "Build momentum",
  "Test and refine",
  "Reach the goal",
];
export type Goal = {
  title: string;
  why: string;
  area: number;
  photo: string;
  actions: string[];
  done: number[];
};
export function roadmap(title: string) {
  return [
    "Define a measurable finish line for “" + title + "”.",
    "Block two weekly sessions and record your starting point.",
    "Complete a small trial and note the hardest part.",
    "Repeat your trial weekly for four weeks.",
    "Ask someone experienced for feedback.",
    "Reach 50% of your target and review costs.",
    "Address your biggest obstacle in three focused sessions.",
    "Complete a rehearsal at 75% of the target.",
    "Review the gap and book your final dates.",
    "Run a full practice and fix one weakness.",
    "Confirm resources and complete the last preparation.",
    "Deliver and document the outcome: " + title,
  ];
}
export const sample: Goal[] = [
  [
    "Hike the Dolomites",
    "Feel strong and free in the mountains.",
    5,
    "Choose a trail|Set a trip budget|Buy hiking boots|Walk 8 km|Complete a hill hike|Train with a loaded pack|Book mountain huts|Hike two consecutive days|Complete the trek|Print trail photos|Share a route guide|Review the hiking year",
  ],
  [
    "Launch my studio",
    "Build a creative practice on my own terms.",
    4,
    "Define my niche|Interview five clients|Design a brand|Publish a portfolio|Send ten proposals|Sign a pilot client|Deliver first project|Collect testimonials|Refine pricing|Launch publicly|Book two retainers|Review revenue",
  ],
  [
    "Summer in Greece",
    "Make time for slow travel.",
    3,
    "Choose islands|Price flights|Start a travel fund|Book flights|Reserve rooms|Plan ferry routes|Spend July in Greece|Organize photos|Write a travel essay|Edit a photo book|Host a Greek dinner|Print the book",
  ],
  [
    "Run a half marathon",
    "Build endurance and confidence.",
    6,
    "Run 2 km|Run three times a week|Complete 5 km|Join a running club|Run 8 km|Enter a race|Finish 10 km|Build to 14 km|Run 16 km|Complete 18 km|Taper mileage|Race 21.1 km",
  ],
  [
    "Create a calm home",
    "Make space for the people I love.",
    2,
    "Audit every room|Create a palette|Declutter the entryway|Donate unused clothes|Plan lighting|Select furniture|Paint the living room|Add plants|Arrange a reading nook|Organize the kitchen|Host friends|Photograph finished rooms",
  ],
].map(([title, why, n, list], area) => ({
  title: String(title),
  why: String(why),
  area,
  photo: pictures[area],
  actions: String(list).split("|"),
  done: Array.from({ length: Number(n) }, (_, i) => i),
}));
