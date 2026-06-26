import { GameLevel } from '../../types';

export interface AdvancedSubmodule {
  id: string;
  emoji: string;
  title: string;
  description: string;
  badge: string;
}

export interface AdvancedModule {
  id: string;
  levelId: number;
  emoji: string;
  title: string;
  subtitle: string;
  description: string;
  color: string; // Tailwind class
  accentColor: string; // Tailwind class
  bannerBg: string; // Tailwind class for container
  badgeColor: string;
  playColor: string;
  submodules: AdvancedSubmodule[];
  curriculumSkills: string[];
}

export const ADVANCED_LEVEL_MAP: Record<number, string> = {
  91: 'imagination_world',
  92: 'mini_professions',
  93: 'problem_solving',
  94: 'entrepreneurship_kids',
  95: 'space_universe',
  96: 'animal_care',
  97: 'time_routine',
  98: 'food_cooking',
  99: 'tiny_science',
  100: 'travel_world',
  101: 'builder_construction',
  102: 'voice_story_creator',
  103: 'treasure_hunt',
  104: 'preschool_sports',
  105: 'mindfulness_calm'
};

export const ADVANCED_LEVELS: GameLevel[] = [
  {
    id: 91,
    title: 'Imagination World',
    type: 'logic',
    theme: 'CREATIVE',
    description: 'Immerse in fantasy storytelling, build magical creatures, design floating dream islands, and explore limitless artistic freedom!',
    curriculum: {
      title: 'Creative Cognition & Association',
      skills: ['Fantasy creature building', 'Creative card story association', 'Imaginative design layout', 'Color mixing glows']
    }
  },
  {
    id: 92,
    title: 'Mini Professions',
    type: 'comparison',
    theme: 'LIFE_SKILLS',
    description: 'Step into real-world workspace roleplays! Act as doctors, chefs, astronauts, and scientists with custom tools and clothes!',
    curriculum: {
      title: 'Social Roleplay & Professions',
      skills: ['Medical diagnostic logic', 'Culinary ingredient assemblies', 'Aerospace fuel coordinates', 'Cooperative task sequences']
    }
  },
  {
    id: 93,
    title: 'Problem Solving Missions',
    type: 'logic',
    theme: 'BRAIN',
    description: 'Rescue key characters, align bridge spans, connect road tracks, and solve smart maze puzzles!',
    curriculum: {
      title: 'Logic & Spatial Problem Solving',
      skills: ['Trapped pet path rescues', 'Arched physical bridge assemblies', 'Track connect flow layouts', 'Algorithmic direction steps']
    }
  },
  {
    id: 94,
    title: 'Entrepreneurship for Kids',
    type: 'logic',
    theme: 'LIFE_SKILLS',
    description: 'Run cozy lemonade stands, toy boutique counters, and sweet cafes! Serve cute animals and understand transaction cycles!',
    curriculum: {
      title: 'Decision Logic & Enterprise Flow',
      skills: ['Boutique item sorting', 'Lemonade squeeze counts', 'Cozy dessert servings', 'Star finance exchanges']
    }
  },
  {
    id: 95,
    title: 'Space & Universe Explorer',
    type: 'comparison',
    theme: 'DISCOVERY',
    description: 'Build futuristic space rockets, discover alien solar systems, connect glowing constellations, and gather star gold!',
    curriculum: {
      title: 'Cosmic Science & Constellations',
      skills: ['Multi-booster aerospace assemblies', 'Alien greetings matchers', 'Luminescent star-track shapes', 'Solar orbit coordinates']
    }
  },
  {
    id: 96,
    title: 'Animal Care World',
    type: 'logic',
    theme: 'EMOTIONAL',
    description: 'Nourish adorable jungle cats, clean muddy elephants, remove ocean sea-nets, and cradle newborn lambs with high empathy!',
    curriculum: {
      title: 'Empathy, Caring & Wildlife Conservation',
      skills: ['Puppy grooming and nourishment', 'Rainforest cheetah first-aid', 'Marine safe trash cleaning', 'Empathy-driven bond counters']
    }
  },
  {
    id: 97,
    title: 'Time & Routine Learning',
    type: 'ordering',
    theme: 'LIFE_SKILLS',
    description: 'Drag dynamic morning blocks, toggle sunset/sunrise cycles, spin gold clock hands, and align seasonal raincoats!',
    curriculum: {
      title: 'Time-Tracking & Healthy Habit Chains',
      skills: ['Morning routine timeline chains', 'Day-night activity matches', 'Clock pointer sun coordination', 'Adapting to seasons & climates']
    }
  },
  {
    id: 98,
    title: 'Food & Cooking Studio',
    type: 'logic',
    theme: 'CREATIVE',
    description: 'Stack multi-layered master sandwiches, bake customized garden pizzas, simmer vibrant vegetable soups, and study kitchen safety!',
    curriculum: {
      title: 'Sensory Culinary Arts & Nutrition',
      skills: ['Balanced food plate assemblies', 'Vibrant ingredient layering', 'Interactive pan sizzle times', 'Hot-cold zone designations']
    }
  },
  {
    id: 99,
    title: 'Tiny Science Lab',
    type: 'logic',
    theme: 'DISCOVERY',
    description: 'Trigger giant baking soda foam volcanoes, formulate bright custom potion hues, magnet-pull keys, and float items in active rivers!',
    curriculum: {
      title: 'Physical Science & Chemical Play',
      skills: ['Effervescent fluid eruptions', 'Subtractive primary colors mixing', 'Float-sink density experiments', 'Electromagnetic attraction grids']
    }
  },
  {
    id: 100,
    title: 'Travel & World Discovery',
    type: 'logic',
    theme: 'DISCOVERY',
    description: 'Passport travel across Taj Mahals, Great Pyramids, and Eiffel Towers! Design global attire and practice Bonjour/Namaste!',
    curriculum: {
      title: 'Global Geoculture & Language Rhythms',
      skills: ['Global landmark puzzle maps', 'Multilingual phrase pronunciations', 'Traditional garment styling', 'World culinary assemblies']
    }
  },
  {
    id: 101,
    title: 'Builder & Construction Zone',
    type: 'logic',
    theme: 'CREATIVE',
    description: 'Stack balance blocks, lay puzzle roadways, build wooden arched riverbridges, and design cute model homes!',
    curriculum: {
      title: 'Architectural Design & Structural Gravity',
      skills: ['Structural balance block towers', 'Transportation route links', 'Residential modules creation', 'Playground layout allocations']
    }
  },
  {
    id: 102,
    title: 'Voice & Story Creator',
    type: 'logic',
    theme: 'AI',
    description: 'Record custom stories, apply robotic/cute voice filters, design funny dialogs, and float story elements via sound waves!',
    curriculum: {
      title: 'Vocal Expression & Interactive Narratives',
      skills: ['Mic dynamic audio capture', 'Vocal pitch filter options', 'Storyboards scene allocations', 'Voice volume kinetic streams']
    }
  },
  {
    id: 103,
    title: 'Treasure Hunt Adventures',
    type: 'matching',
    theme: 'ADVENTURE',
    description: 'Crack sandy pirate chest locks, solve firefly glowing challenges, and trace coordinate maps inside dark caves!',
    curriculum: {
      title: 'Tactical Search & Coordinate Navigation',
      skills: ['Submerged island maps tracking', 'Luminescent cave path tracks', 'Lock mechanisms and patterns', 'Celestial coordinate markers']
    }
  },
  {
    id: 104,
    title: 'Preschool Sports Zone',
    type: 'matching',
    theme: 'MOVEMENT',
    description: 'Flick football goals, throw gravity basketball hoops, steer bikes across obstacle lanes, and do energetic yoga stretches!',
    curriculum: {
      title: 'Kinesthetic Mastery & Coordination Play',
      skills: ['Dynamic football flick mechanics', 'Parabolic hoop gravity arcs', 'Hurdles reaction speed checks', 'Motor coordination balances']
    }
  },
  {
    id: 105,
    title: 'Mindfulness & Calm Corner',
    type: 'matching',
    theme: 'EMOTIONAL',
    description: 'Inhale alongside a cozy glowing space nebula, listen to rain falling on soft leaves, and pack customized jars with gratitude hearts.',
    curriculum: {
      title: 'Emotional Self-Regulation & Mindfulness',
      skills: ['Paced breathing gas cycles', 'Binaural sound mixer dials', 'Sleep sleep sheep balloon drags', 'Daily gratitude heart logs']
    }
  }
];

export const ADVANCED_MODULES: AdvancedModule[] = [
  {
    id: 'IMAGINATION',
    levelId: 91,
    emoji: '🦄',
    title: 'Imagination World',
    subtitle: 'Magical Creatures & Dream Lands',
    description: 'Develop magical creative thinking! Form whimsical creatures, construct custom floating dream islands, and orchestrate wonderful stories with glittering lights and stars!',
    color: 'from-pink-100 via-rose-50 to-orange-100 border-rose-250 text-rose-950 shadow-rose-100/50',
    accentColor: 'text-rose-600 bg-rose-50',
    bannerBg: 'bg-gradient-to-r from-rose-400 via-pink-500 to-rose-600',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    playColor: 'bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-650 hover:to-rose-650 shadow-pink-300',
    curriculumSkills: ['Creature part assembly', 'Freeform sandbox collage', 'Symmetrical color trails', 'Whimsical story sequencing'],
    submodules: [
      { id: 'CREATURE_BUILDER', emoji: '👾', title: 'Magic Creature Builder', description: 'Assemble quirky bodies, wings, crown items, and stars! Tap parts to make them bounce and squeak!', badge: 'Imagine 1' },
      { id: 'DREAM_ISLAND', emoji: '🏝️', title: 'Dream Island Decor', description: 'Furnish your magical floating castle with rainbow stars, candy paths, and funny flying kittens!', badge: 'Imagine 2' },
      { id: 'COLOR_MAGIC', emoji: '✨', title: 'Color Magic Glows', description: 'Mix custom elemental powers on the canvas. Leave beautiful, glowing custom traces!', badge: 'Imagine 3' },
      { id: 'STORY_FANTASY', emoji: '👑', title: 'Story Fairytale World', description: 'Tell the magical tale of a little star looking for a home! Choose decisions to light up the path!', badge: 'Imagine 4' },
      { id: 'FANTASY_PORTALS', emoji: '🌀', title: 'Glow Portals Exploration', description: 'Sling stars through glowing portal circles, matching identical colored entryways to trigger sparkles!', badge: 'Imagine 5' }
    ]
  },
  {
    id: 'PROFESSIONS',
    levelId: 92,
    emoji: '🧑‍⚕️',
    title: 'Mini Professions',
    subtitle: 'Doctor, Chef, Astronaut Roleplays',
    description: 'Step into professional gears! Use real-world logic as cooperative helpers: diagnostic bandaid applications, pancake syrup stackers, and booster science mechanics.',
    color: 'from-cyan-100 via-sky-50 to-indigo-100 border-sky-250 text-indigo-950 shadow-indigo-100/50',
    accentColor: 'text-indigo-600 bg-indigo-50',
    bannerBg: 'bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-600',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    playColor: 'bg-gradient-to-r from-cyan-500 to-indigo-550 hover:from-cyan-600 hover:to-indigo-600 shadow-cyan-300',
    curriculumSkills: ['Profession roleplay', 'Workspace tasks logic', 'Equipment familiarity', 'Empathic interaction'],
    submodules: [
      { id: 'DOCTOR_WORLD', emoji: '🩹', title: 'Cozy Puppy Doctor', description: 'Help a friendly puppy! Listen to cardiac bleeps, and stick colored🩹bandages over his scratches!', badge: 'Prof 1' },
      { id: 'CHEF_KITCHEN', emoji: '🥞', title: 'Magic Pancake Chef', description: 'Cook delicious pancakes! Drag berries, syrup layers, and whipped cream. Sizzle with sounds!', badge: 'Prof 2' },
      { id: 'ASTRONAUT_ADV', emoji: '🚀', title: 'Booster Rocket Launch', description: 'Assemble rocket body shells, connect fuel tubes to glowing match portals, and lift-off to Mars!', badge: 'Prof 3' },
      { id: 'TEACHER_CLASS', emoji: '🏫', title: 'Classroom Mini-lessons', description: 'Match colorful shapes on the board! Highlight lessons to help cute animal students score stars!', badge: 'Prof 4' },
      { id: 'SCIENTIST_LAB', emoji: '🧪', title: 'Chemical Potion Mixer', description: 'Mix multi-hued reagents into science test tubes to spark safe, shiny, and beautiful starry bubble eruptions!', badge: 'Prof 5' }
    ]
  },
  {
    id: 'PROBLEM_SOLVING',
    levelId: 93,
    emoji: '🧠',
    title: 'Problem Solving Missions',
    subtitle: 'Rescue Missions & Puzzle Bridges',
    description: 'Strengthen smart logical planning! Clear pathways, assemble arched wooden planks, connect block tracks, and guide companion critters past obstacles.',
    color: 'from-purple-100 via-fuchsia-50 to-pink-100 border-purple-200 text-purple-950 shadow-purple-100/30',
    accentColor: 'text-pink-600 bg-pink-50',
    bannerBg: 'bg-gradient-to-r from-purple-400 via-fuchsia-500 to-pink-500',
    badgeColor: 'bg-pink-100 text-pink-800 border-pink-200',
    playColor: 'bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-600 hover:to-fuchsia-600 shadow-rose-300',
    curriculumSkills: ['Algorithmic pathway planning', 'Spatial balancing logic', 'Critical thinking steps', 'Debris isolation puzzles'],
    submodules: [
      { id: 'RESCUE_MISSIONS', emoji: '🐱', title: 'Cozy Kitten Rescue', description: 'Clear fallen twigs blockading a fuzzy kitten in a tree. Form step routes safely!', badge: 'Solve 1' },
      { id: 'PUZZLE_BRIDGES', emoji: '🪵', title: 'Bridge Plank Matcher', description: 'Place wooden planks of ascending sizes over a brook to aid forest bunnies to cross!', badge: 'Solve 2' },
      { id: 'PATH_CHALLENGES', emoji: '🛣️', title: 'Bus Track Designer', description: 'Rotate road layout blocks to draw a continuous pathway for the little academic school bus!', badge: 'Solve 3' },
      { id: 'MAZE_ADVENTURES', emoji: '🌀', title: 'Lost Firefly Labyrinth', description: 'Steer glowing fireflies back to ancient trees using direction arrows, bypassing stone walls.', badge: 'Solve 4' },
      { id: 'SEQUENCE_PLANNING', emoji: '📦', title: 'Sow Seed Sequences', description: 'Assemble task logs: Dig Earth 🟤 -> Plant seed 🌱 -> Shower water 💧 -> Sunshine ☀️!', badge: 'Solve 5' }
    ]
  },
  {
    id: 'ENTREPRENEURSHIP',
    levelId: 94,
    emoji: '🍋',
    title: 'Entrepreneurship for Kids',
    subtitle: 'Toy Shops & Lemonade Stands',
    description: 'Spark business confidence and choices! Organize custom stock shelves, serve sweet lemonade glasses, and manage earned stars to buy shop upgrades!',
    color: 'from-amber-100 via-yellow-50 to-emerald-100 border-yellow-250 text-slate-800 shadow-yellow-105/20',
    accentColor: 'text-amber-600 bg-amber-50',
    bannerBg: 'bg-gradient-to-r from-amber-400 to-emerald-500',
    badgeColor: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    playColor: 'bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-600 hover:to-emerald-600 shadow-amber-300',
    curriculumSkills: ['Resource management basics', 'Task coordination', 'Transaction and value loops', 'Organizational layouts'],
    submodules: [
      { id: 'LEMONADE_STAND', emoji: '🍹', title: 'Golden Lemonade Stand', description: 'Squeeze fresh yellow lemons, add cups, stir amber honey, and check out visual gold star transactions!', badge: 'Biz 1' },
      { id: 'TOY_SHOP', emoji: '🧸', title: 'Boutique Toy Organizer', description: 'Sort teddy bears, soccer balls, and shiny toy trucks onto custom shelves matching visual sizes!', badge: 'Biz 2' },
      { id: 'CANDY_STORE', emoji: '🍬', title: 'Lollipop Pouch Packer', description: 'Pack colorful jelly beans into jars. Match specified child requests to earn extra stars!', badge: 'Biz 3' },
      { id: 'MINI_CAFE', emoji: '☕', title: 'Cozy Croissant Cafe', description: 'Sling fresh juice cups and decorated pastries to cute, hungry woodland animal clients!', badge: 'Biz 4' },
      { id: 'REWARD_MARKET', emoji: '🏪', title: 'Mascot Shop Upgrades', description: 'Spend earned business star profits to expand cute cafe flowerpots, star flags, and canopy umbrellas!', badge: 'Biz 5' }
    ]
  },
  {
    id: 'SPACE_UNIVERSE',
    levelId: 95,
    emoji: '🪐',
    title: 'Space & Universe Explorer',
    subtitle: 'Rocket Builders & Constellations',
    description: 'An epic space odyssey! Formulate booster rocket modules, connect shiny star coordinates to reveal constellation beasts, and explore planetary gravities!',
    color: 'from-blue-105 via-slate-50 to-indigo-100 border-slate-200 text-indigo-950 shadow-slate-100/50',
    accentColor: 'text-indigo-650 bg-slate-50',
    bannerBg: 'bg-gradient-to-r from-slate-700 via-indigo-850 to-purple-800',
    badgeColor: 'bg-indigo-150 text-indigo-800 border-indigo-200',
    playColor: 'bg-gradient-to-r from-slate-600 to-indigo-650 hover:from-slate-700 hover:to-indigo-700 shadow-indigo-350',
    curriculumSkills: ['Space exploration concepts', 'Visuospatial star connecting', 'Structural space blocks', 'Gravitational sizing matches'],
    submodules: [
      { id: 'ROCKET_BUILDER', emoji: '🚀', title: 'Cosmic Rocket Assembly', description: 'Stack nose cones, thrusters, solar wings, and astronaut portals! Launch with massive fire sparks!', badge: 'Space 1' },
      { id: 'CONSTELLATION_HUNT', emoji: '🌟', title: 'Star Constellation Connect', description: 'Trace luminous outline guide lines to uncover magical animal constellations like lions or dolphins!', badge: 'Space 2' },
      { id: 'PLANET_ADVENTURE', emoji: '🪐', title: 'Planetary Gravity Leap', description: 'Make Leopold vault past asteroid rings. Touch planets of matching colors to recharge booster energy!', badge: 'Space 3' },
      { id: 'ALIEN_DISCOVERY', emoji: '👾', title: 'Alien Symbol Matching', description: 'Help alien buddies pair duplicate futuristic holographic signs on their cosmic display screens!', badge: 'Space 4' },
      { id: 'SPACE_TREASURE', emoji: '🛰️', title: 'Orbit Satellite Scanner', description: 'Flick sensor frequencies to match radio lines. Lock and locate historic space capsules nested on Mars!', badge: 'Space 5' }
    ]
  },
  {
    id: 'ANIMAL_CARE',
    levelId: 96,
    emoji: '🐼',
    title: 'Animal Care World',
    subtitle: 'Pet Care & Jungle Wilderness Rescues',
    description: 'Cultivate deep empathy and connections! Groom little visual pets, clear debris around jungle leopards, clean oceans, and cradle baby sheep to sleep.',
    color: 'from-emerald-100 via-teal-50 to-blue-105 border-teal-200 text-teal-950 shadow-emerald-50',
    accentColor: 'text-teal-650 bg-teal-50',
    bannerBg: 'bg-gradient-to-r from-emerald-450 via-teal-500 to-cyan-505',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    playColor: 'bg-gradient-to-r from-emerald-555 to-teal-555 hover:from-emerald-600 hover:to-teal-600 shadow-emerald-300',
    curriculumSkills: ['Empathy and nurture tasks', 'Wildlife awareness', 'Environmental cleanup actions', 'Responsive first-aid logic'],
    submodules: [
      { id: 'PET_CARE', emoji: '🐕', title: 'Puppy Feeding & Groom', description: 'Give fresh milk bowls, comb fluffy gold fur, and slide cozy toys to make the little pup bark happily!', badge: 'Care 1' },
      { id: 'JUNGLE_RESCUE', emoji: '🐆', title: 'Rainforest Cheetah Cure', description: 'Treat a baby jungle tiger! Clean muddy spots, put on soothing leaves, and apply custom flower Bandaids!', badge: 'Care 2' },
      { id: 'OCEAN_ANIMALS', emoji: '🐋', title: 'Ocean Sea-Turtle Safe', description: 'Drag plastic nets away from ocean reefs. Watch happy dolphins leap out of sparkling waters!', badge: 'Care 3' },
      { id: 'SAFARI_WORLD', emoji: '🐘', title: 'Safari Elephant Shower', description: 'Scrub forest mud patches off baby elephants using water sprayers. Suckle giraffe colts with fresh eucalyptus leaves!', badge: 'Care 4' },
      { id: 'BABY_ANIMAL_CARE', emoji: '🐑', title: 'Newborn Lamb Cradle', description: 'Rock baby sleep sheep! Tuck them inside warm blankets, drag stars overhead, and hum sleep melodies.', badge: 'Care 5' }
    ]
  },
  {
    id: 'TIME_ROUTINE',
    levelId: 97,
    emoji: '⏰',
    title: 'Time & Routine Learning',
    subtitle: 'Day & Night cycles & Seasons Fun',
    description: 'Unify healthy daily habits! Coordinate sunrise breakfast steps, flip noon/bedtime solar sliders, spin target clock hands, and match raincoats to weather seasons!',
    color: 'from-violet-100 via-purple-50 to-fuchsia-100 border-purple-200 text-purple-955 shadow-purple-50',
    accentColor: 'text-purple-600 bg-purple-50',
    bannerBg: 'bg-gradient-to-r from-violet-400 via-purple-500 to-fuchsia-505',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    playColor: 'bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-600 hover:to-fuchsia-600 shadow-purple-300',
    curriculumSkills: ['Daily scheduling logic', 'Aesthetic time matching', 'Climatology garments', 'Clock hand coordination'],
    submodules: [
      { id: 'MORNING_ROUTINE', emoji: '🌅', title: 'Morning Sequence Order', description: 'Drag layout panels: Wake Up ☀️ -> Brush teeth 🦷 -> Eat eggs 🍳 -> Pack classroom backpack 🎒!', badge: 'Time 1' },
      { id: 'DAY_NIGHT', emoji: '🌗', title: 'Day & Night Slider', description: 'Toggle sun and moon! Position correct items like starry pajamas for dusk and sunscreen for peak noon.', badge: 'Time 2' },
      { id: 'SEASONS_WORLD', emoji: '🍁', title: 'Seasons Outfit Matcher', description: 'Dress Buddy! Select cozy woolen beanies for winter snowfall, or rain umbrellas for monsoon rainclouds!', badge: 'Time 3' },
      { id: 'CLOCK_ADVENTURE', emoji: '🕒', title: 'Golden Clock Pointer', description: 'Drag high gold clock hands. Align the arrows to match a specific task description (e.g. 午后 3:00 Snack Time)!', badge: 'Time 4' },
      { id: 'WEEKDAYS_FUN', emoji: '📅', title: 'Weekly Fun Train', description: 'Fill the weekday train cars (Monday to Friday) with delicious, healthy fuel fruit matching daily colors!', badge: 'Time 5' }
    ]
  },
  {
    id: 'FOOD_COOKING',
    levelId: 98,
    emoji: '🍳',
    title: 'Food & Cooking Studio',
    subtitle: 'Healthy Meals & Sizzling Sandwiches',
    description: 'Foster dietary awareness and motor skill coordination! Build towering multi-layer clubs, design customized garden pizza bases, and learn important stove-safety rules!',
    color: 'from-orange-100 via-yellow-50 to-red-100 border-orange-200 text-[#5c0f20] shadow-orange-100/50',
    accentColor: 'text-orange-655 bg-orange-50',
    bannerBg: 'bg-gradient-to-r from-amber-450 via-orange-500 to-red-500',
    badgeColor: 'bg-orange-105 text-orange-900 border-orange-200',
    playColor: 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-650 shadow-orange-350',
    curriculumSkills: ['Nutrient plate balance', 'Ingredient assemblies', 'Cooking process times', 'Stove safety zone recognition'],
    submodules: [
      { id: 'HEALTHY_MEAL', emoji: '🥗', title: 'Wholesome Green Plates', description: 'Pack visual meals with green lettuces, red strawberries, and milk, avoiding sticky caramel logs.', badge: 'Chef 1' },
      { id: 'SANDWICH_CREATOR', emoji: '🥪', title: 'Pancake Layer Stack', description: 'Stack sandwiches higher! Trace horizontal aligns of cheese, fresh tomatoes, wheat bread, and honey.', badge: 'Chef 2' },
      { id: 'FRUIT_FUN', emoji: '🍇', title: 'Fruit Salad Carver', description: 'Tap juicy oranges, blueberries, and bananas, sorting them inside bowls while counting ingredients!', badge: 'Chef 3' },
      { id: 'COOKING_ADV', emoji: '🍲', title: 'Sizzling Vegetable Soups', description: 'Simmer vegetable broth! Stir ingredients in real time inside a hot boiling visual cooker with steam!', badge: 'Chef 4' },
      { id: 'KITCHEN_SAFETY', emoji: '🧤', title: 'Safety Mittens Quiz', description: 'Point and filter correct items: wear protective mittens for hot ovens; store clean forks in drawers.', badge: 'Chef 5' }
    ]
  },
  {
    id: 'TINY_SCIENCE',
    levelId: 99,
    emoji: '🌋',
    title: 'Tiny Science Lab',
    subtitle: 'Potions & Volcano Eruptions',
    description: 'Magic physical science play! Bubble giant colorful baking soda volcanoes, blend cyan/yellow drips to discover subtractive secondary hues, and drop magnets to attract key grids!',
    color: 'from-pink-101 via-rose-50 to-purple-101 border-rose-200 text-rose-950 shadow-rose-100/30',
    accentColor: 'text-pink-600 bg-pink-50',
    bannerBg: 'bg-gradient-to-r from-pink-400 via-rose-500 to-purple-555',
    badgeColor: 'bg-pink-101 text-pink-800 border-pink-200',
    playColor: 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 shadow-pink-350',
    curriculumSkills: ['Experimental tracking', 'Primary color subtraction', 'Fluid buoyancy/density concepts', 'Magnetic forces'],
    submodules: [
      { id: 'VOLCANO_LAB', emoji: '🌋', title: 'Soda Volcano Foam', description: 'Drip bicarbonate powder inside clay mountains to trigger a bright, sparkly magenta visual lava flow!', badge: 'Science 1' },
      { id: 'COLOR_MIXING', emoji: '🎨', title: 'Glowing potion Blend', description: 'Douse glass jars with drops of yellow and blue to observe custom neon-green magical light sprouts!', badge: 'Science 2' },
      { id: 'FLOAT_SINK', emoji: '⛵', title: 'Buoyancy Density Tank', description: 'Throw items in water! Lightweight wooden corks/feathers float high; heavier pennies set instantly.', badge: 'Science 3' },
      { id: 'MAGNET_FUN', emoji: '🧲', title: 'Electromagnetic Scavenger', description: 'Hover a big red horseshoe magnet to pick up metal bolts, nails, and pins, bypassing dry leaves!', badge: 'Science 4' },
      { id: 'BUBBLE_EXPERIMENTS', emoji: '🧼', title: 'Geometry Soap Bubbles', description: 'Blow giant square or circular soapy bubbles! Track coordinates of floating bubbles to pop them.', badge: 'Science 5' }
    ]
  },
  {
    id: 'TRAVEL_WORLD',
    levelId: 100,
    emoji: '🗺️',
    title: 'Travel & World Discovery',
    subtitle: 'Global Landmarks & Cultural Dress-Up',
    description: 'An interactive passport voyage! Explore global monuments Taj Mahal/Eiffel, coordinate traditional dresses, and sound basic Bonjour and Namaste words!',
    color: 'from-indigo-101 via-sky-50 to-purple-105 border-indigo-200 text-indigo-950 shadow-indigo-100/30',
    accentColor: 'text-indigo-600 bg-indigo-50',
    bannerBg: 'bg-gradient-to-r from-indigo-505 via-sky-500 to-purple-555',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-[#c5b3e6]',
    playColor: 'bg-gradient-to-r from-indigo-500 via-sky-650 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-indigo-350',
    curriculumSkills: ['Global geography', 'Symmetric architectural shapes', 'Attire customizations', 'Foreign phonetic loops'],
    submodules: [
      { id: 'COUNTRY_EXPLORER', emoji: '🗾', title: 'Global Passport Maps', description: 'Mark world travel stamps on maps! Voyage across beautiful scenic views of India, France, and Japan!', badge: 'World 1' },
      { id: 'MONUMENT_ADV', emoji: '🏛️', title: 'Symmetric Taj Mahal', description: 'Trace gorgeous symmetric spires of the Taj Mahal or Great Pyramid blocks, adding floral ornaments!', badge: 'World 2' },
      { id: 'WORLD_FOODS', emoji: '🥟', title: 'Gourmet Taco Workshop', description: 'Toss visual tacos with lettuce/cheese, or roll neat round dumplings into bamboo cook baskets!', badge: 'World 3' },
      { id: 'CULTURAL_DRESS', emoji: '🌾', title: 'Attire Costume Studio', description: 'Dress up Buddy! Adorn customized traditional Japanese kimonos, Indian saris, or Peruvian ponchos.', badge: 'World 4' },
      { id: 'LANGUAGE_DISCOVERY', emoji: '🗣️', title: 'Namaste & Bonjour Mic', description: 'Say high-pitch friendly salutations: \"Namaste,\" \"Hi,\" and \"Bonjour!\" to observe mascot wave responses!', badge: 'World 5' }
    ]
  },
  {
    id: 'BUILDER_ZONE',
    levelId: 101,
    emoji: '🏗️',
    title: 'Builder & Construction Zone',
    subtitle: 'Balance Block Towers & Road Designs',
    description: 'Boost young architectural spatial cognitive logic! Construct high balanced block structures, layout road puzzle connect layouts, and design cozy kid doll houses!',
    color: 'from-amber-100 via-yellow-50 to-orange-101 border-yellow-250 text-slate-800 shadow-yellow-105/20',
    accentColor: 'text-amber-600 bg-amber-50',
    bannerBg: 'bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-600',
    badgeColor: 'bg-yellow-105 text-yellow-800 border-yellow-200',
    playColor: 'bg-gradient-to-r from-yellow-501 to-orange-501 hover:from-yellow-601 hover:to-orange-601 shadow-amber-300',
    curriculumSkills: ['Structural balance block tower math', 'Route link alignments', 'Spatial residential layouts', 'Construction actions'],
    submodules: [
      { id: 'TOWER_BUILDER', emoji: '🧱', title: 'Balance Block Stack', description: 'Plank balance! Tap and land blocks exactly over central points. Raise blocks higher!', badge: 'Build 1' },
      { id: 'ROAD_DESIGNER', emoji: '🛣️', title: 'Block Highway Connect', description: 'Tackle jigsaw puzzles! Flip and drag asphalt blocks together to guide cute visual concrete trucks.', badge: 'Build 2' },
      { id: 'BRIDGE_CONSTRUCT', emoji: '🌉', title: 'Arched Footbridge Wood', description: 'Construct wooden arcs over active river runs. Test weights using funny jumping mascot leaps!', badge: 'Build 3' },
      { id: 'HOUSE_CREATOR', emoji: '🏡', title: 'Dollhouse Cabin Studio', description: 'Affix roofs, customized flower boxes, chimneys, and visual windows onto wooden dollhouse frame panels!', badge: 'Build 4' },
      { id: 'CITY_BUILDER', emoji: '🏙️', title: 'Minipolis Playground Layout', description: 'Lay custom schools, carousel blocks, and waterponds onto visual grid coordinates to draft a toy village!', badge: 'Build 5' }
    ]
  },
  {
    id: 'VOICE_STORY',
    levelId: 102,
    emoji: '🎤',
    title: 'Voice & Story Creator',
    subtitle: 'Record stories & Change funny voices',
    description: 'Trigger vocal confidence and expressions! Record stories, apply funny high robotic/dinosaur voice modifiers, and float cozy stars on canvas based on voice volume!',
    color: 'from-pink-100 via-rose-50 to-orange-100 border-rose-250 text-rose-950 shadow-rose-100/50',
    accentColor: 'text-rose-600 bg-rose-50',
    bannerBg: 'bg-gradient-to-r from-rose-450 via-pink-500 to-rose-555',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    playColor: 'bg-gradient-to-r from-pink-550 to-rose-550 hover:from-pink-600 hover:to-rose-600 shadow-pink-300',
    curriculumSkills: ['Vocal expression', 'Digital speech modifier', 'Story layout curation', 'Sound wave mapping'],
    submodules: [
      { id: 'RECORD_STORY', emoji: '🎙️', title: 'Vocal Star Cloud Record', description: 'Speak into the microphone to build sparkling visual star nebula tracks on the dark cosmic space sky!', badge: 'Voice 1' },
      { id: 'CHARACTER_VOICES', emoji: '🦖', title: 'Dino & Robot Voice Box', description: 'Hold buttons to record words. Tap to translate sounds to cute Robo-Bud or Leo Lion roaring tones!', badge: 'Voice 2' },
      { id: 'STORY_BUILDER', emoji: '📸', title: 'Mascot Stage Stories', description: 'Select custom woodland backgrounds and drag companion cast to trigger speech lines.', badge: 'Voice 3' },
      { id: 'STORY_ENDING', emoji: '🔮', title: 'Decide Fairytale paths', description: 'Pick endings! Should the small star turn to a crystal key or float to a giant forest wizard tower?', badge: 'Voice 4' },
      { id: 'VOICE_ADVENTURE', emoji: '🎶', title: 'Kinetic Particle Flutes', description: 'Sing or hum rhythmic scales to guide fluffy floating dandelion seeds directly into target plant bins.', badge: 'Voice 5' }
    ]
  },
  {
    id: 'TREASURE_HUNT',
    levelId: 103,
    emoji: '🏴‍☠️',
    title: 'Treasure Hunt Adventures',
    subtitle: 'Pirate Chests & Luminescent Caves',
    description: 'Stir deep explore curiosities! Decrypt pirate sand locks, traverse through dark neon caverns alongside fireflies, and map star maps to gather historical crowns!',
    color: 'from-blue-105 via-indigo-50 to-emerald-100 border-indigo-200 text-indigo-950 shadow-indigo-100/50',
    accentColor: 'text-indigo-650 bg-indigo-50',
    bannerBg: 'bg-gradient-to-r from-blue-400 via-indigo-500 to-emerald-505',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    playColor: 'bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 shadow-blue-300',
    curriculumSkills: ['Analytical maps coordinate tracking', 'Somatic sensory searches', 'Sequence pattern unlocking', 'Navigation logic'],
    submodules: [
      { id: 'PIRATE_ISLAND', emoji: '🏝️', title: 'Submerged Pirate Chests', description: 'Gently sweep sea shells away from beach gold lock boxes, tapping correct colors to unlock crown prizes!', badge: 'Hunt 1' },
      { id: 'HIDDEN_CAVE', emoji: '🕯️', title: 'Neon Cavern Firefly', description: 'Guide glowing fireflies to light up ancient cave walls. Find target shapes hidden behind crystal blocks!', badge: 'Hunt 2' },
      { id: 'JUNGLE_TREASURE', emoji: '🐒', title: 'Wood Monkey Lock Puzzle', description: 'Feed the jungle monkey! Match identical sequence patterns on banana keys to lift heavy bridge logs.', badge: 'Hunt 3' },
      { id: 'ANCIENT_TEMPLE', emoji: '🏛️', title: 'Ruby Coordinate Map', description: 'Navigate paths matching coordinates! Position Leopold onto specific matrix blocks to unearth gems!', badge: 'Hunt 4' },
      { id: 'NEBULA_TREASURE', emoji: '🛰️', title: 'Nebula Capsule Scan', description: 'Lock in coordinate stardust tracks! Assemble satellite radar lines to track down historical astronaut space-pouches!', badge: 'Hunt 5' }
    ]
  },
  {
    id: 'SPORTS_ZONE',
    levelId: 104,
    emoji: '⚽',
    title: 'Preschool Sports Zone',
    subtitle: 'Football Flicks & Parabolic Basketballs',
    description: 'Promote fun physical reactions and high coordination! Flick football kicks to goal corners, trigger elegant basketball hoop arches, and guide racers along lanes!',
    color: 'from-indigo-101 via-sky-50 to-purple-105 border-indigo-200 text-indigo-950 shadow-indigo-100/30',
    accentColor: 'text-indigo-600 bg-indigo-50',
    bannerBg: 'bg-gradient-to-r from-indigo-505 via-sky-500 to-purple-555',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-[#c5b3e6]',
    playColor: 'bg-gradient-to-r from-indigo-500 via-sky-600 to-purple-600 hover:from-indigo-600 hover:to-purple-705 shadow-indigo-300',
    curriculumSkills: ['Kinesthetic reaction speeds', 'Trajectory alignments', 'Lane-steering logic', 'Motor yoga coordination'],
    submodules: [
      { id: 'MINI_FOOTBALL', emoji: '🥅', title: 'Diagonal Football Flick', description: 'Flick physical soccer balls past a cute waving mascot goalie into the top-corner net pockets!', badge: 'Sport 1' },
      { id: 'BASKETBALL_FUN', emoji: '🏀', title: 'Parabolic Hoop Gravity', description: 'Sling red basketballs! Select correct angle pointers to launch balls through star goal rims!', badge: 'Sport 2' },
      { id: 'RACING_TRACK', emoji: '🚲', title: 'Kids Bicycle Speedway', description: 'Guide Leopold along lanes using arrow clicks! Dodge cone hurdles and pack sweet water bottles.', badge: 'Sport 3' },
      { id: 'OBSTACLE_RUN', emoji: '🦘', title: 'Hurdle Kangaroo Vault', description: 'Tap jumps! Time leaps to vault over stones and duck under moss logs in a moving visual speedway!', badge: 'Sport 4' },
      { id: 'MOVEMENT_CHALLENGE', emoji: '🧘', title: 'Mascot Co-play Yoga', description: 'Follow your mascot! Align your arms and do rapid hop counters in a co-op visual stretch workout.', badge: 'Sport 5' }
    ]
  },
  {
    id: 'MINDFULNESS_CALM',
    levelId: 105,
    emoji: '🧘',
    title: 'Mindfulness & Calm Corner',
    subtitle: 'Breathing nebula, Rain mixers & Bedtime sheep',
    description: 'Cultivate deep self-regulation! Hold paced deep breathing alongside a beautiful cosmic nebula, blend calming forest rains, and pack custom jars of gratitude hearts.',
    color: 'from-slate-101 via-indigo-50 to-purple-105 border-purple-200 text-[#1f2937] shadow-indigo-100/30',
    accentColor: 'text-slate-655 bg-slate-50',
    bannerBg: 'bg-gradient-to-r from-slate-600 via-indigo-800 to-purple-700',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
    playColor: 'bg-gradient-to-r from-slate-700 via-indigo-700 to-purple-800 hover:from-slate-800 hover:to-purple-900 shadow-indigo-300',
    curriculumSkills: ['Deep breath gas pacing', 'Custom binaural music mix', 'Gratitude emotional logs', 'Low-intensity relaxation'],
    submodules: [
      { id: 'BREATHING_GAMES', emoji: '💨', title: 'Cozy Nebula Breathe', description: 'Inhale, hold, and exhale alongside a beautiful, glowing cosmic nebula. Soft ambient sound waves keep pace.', badge: 'Calm 1' },
      { id: 'CALM_STORIES', emoji: '📖', title: 'Sleep Woods Lullabies', description: 'Listen to gentle storytelling of sleeping forest animals. Read fables under soft, twilight screens.', badge: 'Calm 2' },
      { id: 'GRATITUDE_MOMENTS', emoji: '💝', title: 'Gratitude Heart Jar', description: 'Drag sparkling yellow hearts: "I am grateful for Mum," "My pets," and "Baking cookies" into jars!', badge: 'Calm 3' },
      { id: 'RELAXATION_SOUNDS', emoji: '🌧️', title: 'Binaural Sound Mixer', description: 'Slide dials to mix ambient sounds: falling raindrops, crackling campfire logs, and soft flutes.', badge: 'Calm 4' },
      { id: 'BEDTIME_JOURNEY', emoji: '🐑', title: 'Bedtime Balloon Float', description: 'Slide cuddly sleeping sheep balloons over picket fences to snuggle them down safely.', badge: 'Calm 5' }
    ]
  }
];
