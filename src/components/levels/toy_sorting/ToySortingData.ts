export interface ToySortingGameLevel {
  id: number;
  title: string;
  type: 'counting' | 'matching' | 'sequencing' | 'comparison' | 'ordering' | 'addition' | 'decomposition' | 'logic';
  theme: 'JUNGLE' | 'CANDY' | 'RAINBOW' | 'TREASURE' | 'FANTASY' | 'SPACE' | 'OCEAN';
  description: string;
  curriculum: {
    title: string;
    skills: string[];
  };
}

export const TOY_SORTING_LEVELS: ToySortingGameLevel[] = [
  {
    id: 21,
    title: '🧸 Toy Box Sorting',
    type: 'matching',
    theme: 'CANDY',
    description: 'Help organize the nursery by placing teddy bears, cars, balls, and blocks in their baskets!',
    curriculum: {
      title: 'Objects Sorting',
      skills: ['Toy Discrimination', 'Visual Association', 'Category Classification']
    }
  },
  {
    id: 22,
    title: '🍎 Food Sort Party',
    type: 'logic',
    theme: 'JUNGLE',
    description: 'Load fruits, veggies, snacks, and drinks into the correct garden picnic baskets!',
    curriculum: {
      title: 'Food Categorization',
      skills: ['Healthy Grouping', 'Picnic Setup', 'Daily Food Habits']
    }
  },
  {
    id: 23,
    title: '🐻 Animal Home Sorting',
    type: 'comparison',
    theme: 'RAINBOW',
    description: 'Help cute animals find their way home to nests, ponds, or burrows!',
    curriculum: {
      title: 'Habitat Discovery',
      skills: ['Fauna Grouping', 'Land and Water Homes', 'Environmental Awareness']
    }
  },
  {
    id: 24,
    title: '🎈 Color & Shape Sorting',
    type: 'ordering',
    theme: 'FANTASY',
    description: 'Sort rainbow balloons, blocks, and shapes together in this bright playground party!',
    curriculum: {
      title: 'Multi-Attribute Sorting',
      skills: ['Color Association', 'Shape Discrimination', 'Pattern Play']
    }
  },
  {
    id: 25,
    title: '🚂 Toy Train Classification',
    type: 'addition',
    theme: 'TREASURE',
    description: 'Classify various items into specialized train wagons and watch the train march away!',
    curriculum: {
      title: 'Advanced Sorting',
      skills: ['Synthesized Grouping', 'Complex Associations', 'Categorical Logic']
    }
  }
];
