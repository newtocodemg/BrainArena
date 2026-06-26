export interface PatternPlayGameLevel {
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

export const PATTERN_PLAY_LEVELS: PatternPlayGameLevel[] = [
  {
    id: 31,
    title: '🚂 Toy Train Color Tracks',
    type: 'logic',
    theme: 'RAINBOW',
    description: 'Listen to the engine chug! Tap the missing piece to link the train wagons in a color pattern!',
    curriculum: {
      title: 'Repetitive Sequencing',
      skills: ['AB Patterns', 'ABB Patterns', 'Color Continuation']
    }
  },
  {
    id: 32,
    title: '🎵 Magical Beat Playground',
    type: 'logic',
    theme: 'FANTASY',
    description: 'Feel the rhythm flow! Help our dancing mascots hit the high drums and match the musical routine!',
    curriculum: {
      title: 'Auditory & Visual Rhythm',
      skills: ['Rhythmic Sequence Recognition', 'Beat Continuation', 'Symbolic Translation']
    }
  },
  {
    id: 33,
    title: '🪩 Disco Rainbow Dance Floor',
    type: 'logic',
    theme: 'FANTASY',
    description: 'Step on the glowing neon tiles in the correct pattern sequence to make our mascot dance under the disco ball!',
    curriculum: {
      title: 'Structural Sequences',
      skills: ['Dance Floor Light Patterns', 'Coordination & Rhythm', 'Tile Sequence Match']
    }
  },
  {
    id: 34,
    title: '🫧 Fizzy Bubble Pop Sequences',
    type: 'logic',
    theme: 'RAINBOW',
    description: 'Pop floating bubble sequences drifting through the cloud sky in the correct color pattern!',
    curriculum: {
      title: 'Action Pattern Recognition',
      skills: ['Vertical Motion Sequences', 'Bubble Pop Coordination', 'Logical Flow Prediction']
    }
  },
  {
    id: 35,
    title: '🌅 Morning Routine Story Flow',
    type: 'ordering',
    theme: 'RAINBOW',
    description: 'Arrange everyday comic scenes (wake up, eat cereal, brush teeth, ride the bus) into the perfect chronological story flow!',
    curriculum: {
      title: 'Temporal Logic',
      skills: ['Story Order Sequences', 'Chronology Logic', 'Cause & Sequence Layout']
    }
  }
];
