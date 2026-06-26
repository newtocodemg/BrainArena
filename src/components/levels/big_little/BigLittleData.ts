export interface BigLittleGameLevel {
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

export const BIG_LITTLE_LEVELS: BigLittleGameLevel[] = [
  {
    id: 41,
    title: '🐘 Big or Small Safari',
    type: 'comparison',
    theme: 'JUNGLE',
    description: 'Safari exploration! Meet the cute animals and discover who is bigger or smaller!',
    curriculum: {
      title: 'Size & Scale Comparison',
      skills: ['Size Discrimination', 'Relative Dimensions', 'Scaling Concepts']
    }
  },
  {
    id: 42,
    title: '🧃 Juice Fill Party',
    type: 'comparison',
    theme: 'CANDY',
    description: 'Yummy café! Choose the cups with more or less juice for a sweet treat!',
    curriculum: {
      title: 'Volume & Capacity',
      skills: ['Volume Comparison', 'More vs Less', 'Capacity Estimation']
    }
  },
  {
    id: 43,
    title: '🏗️ Tower Build Challenge',
    type: 'ordering',
    theme: 'TREASURE',
    description: 'Block builders! Tap block bricks to build up the short tower to equal heights!',
    curriculum: {
      title: 'Height Alignment & Problem Solving',
      skills: ['Height Matching', 'Fine Motor Tapping', 'Equivalency Concepts']
    }
  },
  {
    id: 44,
    title: '🎈 Balloon Heavy or Light Carnival',
    type: 'comparison',
    theme: 'RAINBOW',
    description: 'Balloon weight balance! Weigh various cute objects on the scale platform!',
    curriculum: {
      title: 'Weight & Gravity Balance',
      skills: ['Heavy vs Light Estimation', 'Weight Scaling', 'Balance Principles']
    }
  },
  {
    id: 45,
    title: '🐢 Fast & Slow playground race',
    type: 'logic',
    theme: 'FANTASY',
    description: 'Playground race tracking! Guess who will finish first and watch the joyful animals run!',
    curriculum: {
      title: 'Speed & Motion Logic',
      skills: ['Speed Comparison', 'Predictive Analysis', 'Relative Fast vs Slow']
    }
  }
];
