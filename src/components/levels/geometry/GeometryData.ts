export interface GeometryGameLevel {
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

export const GEOMETRY_LEVELS: GeometryGameLevel[] = [
  {
    id: 11,
    title: '🟢 Shape Detective Mission',
    type: 'matching',
    theme: 'JUNGLE',
    description: 'Tap objects to collect them and drag them into the correct shape portal tunnels!',
    curriculum: {
      title: 'Shape Adventure World',
      skills: ['Feature Sorting', 'Dynamic Drag & Drop', 'Visual Matching']
    }
  },
  {
    id: 12,
    title: '🟣 Magic World Builder',
    type: 'logic',
    theme: 'FANTASY',
    description: 'Assemble beautiful objects using interactive snap-to-fit shape pieces!',
    curriculum: {
      title: 'Spatial Composition',
      skills: ['Part-to-Whole Assembly', 'Outline Snapping', 'Form Reconstruction']
    }
  },
  {
    id: 13,
    title: '🔵 Shape Runner Adventure',
    type: 'sequencing',
    theme: 'SPACE',
    description: 'Guide our character over platforms and dodge lava pools using direction arrows!',
    curriculum: {
      title: 'Spatial Sequencing',
      skills: ['Sequence Execution', 'Obstacle Avoidance', 'Pathfinding Logic']
    }
  },
  {
    id: 14,
    title: '🟡 Treasure Shape Hunt',
    type: 'counting',
    theme: 'TREASURE',
    description: 'Search the jungle and tap shapes to collect glittering gold coins!',
    curriculum: {
      title: 'Shape Recognition',
      skills: ['Visual Search', 'Shape Discrimination', 'Reward Collection']
    }
  },
  {
    id: 15,
    title: '🔴 Magic Transformation World',
    type: 'logic',
    theme: 'RAINBOW',
    description: 'Use the magical wand tool to transform raw shapes into animated vehicles, robots, and homes!',
    curriculum: {
      title: 'Geometry Metamorphosis',
      skills: ['Creative Association', 'Metamorphosis Animation', 'Interactive Physics']
    }
  }
];
