export interface GameFaqItem {
  question: string;
  answer: string;
}

export interface GameGuide {
  overview: string[];
  howToPlay: string[];
  controls: { input: string; action: string }[];
  strategies: string[];
  about: string[];
  faqs: GameFaqItem[];
}

// Parts 2 to 6 guides will be imported and spread below as you add each part:
// import { PART2_GUIDES } from './guides/part2';
// import { PART3_GUIDES } from './guides/part3';
// import { PART4_GUIDES } from './guides/part4';
// import { PART5_GUIDES } from './guides/part5';
// import { PART6_GUIDES } from './guides/part6';

export const GAME_GUIDES: Record<string, GameGuide> = {
  // ...PART2_GUIDES,
  // ...PART3_GUIDES,
  // ...PART4_GUIDES,
  // ...PART5_GUIDES,
  // ...PART6_GUIDES,
};
