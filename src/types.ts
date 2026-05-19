/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameMode = 'home' | 'cake' | 'macaron' | 'boba' | 'about';

export interface CakeState {
  shape: 'circle' | 'heart' | 'star' | 'kitty';
  flavor: 'strawberry' | 'chocolate' | 'vanilla' | 'matcha';
  step: 'mix' | 'bake' | 'frost' | 'decorate' | 'review';
  bowlIngredients: string[];
  isMixed: boolean;
  bakeProgress: number;
  isBaked: boolean;
  icingColor: string;
  toppings: string[];
}

export interface MacaronState {
  shellColor: string;
  fillingFlavor: string;
  stampType: 'kitty_face' | 'cute_bow' | 'tiny_heart' | 'star';
  step: 'shells' | 'filling' | 'stamp' | 'review';
}

export interface BobaState {
  baseType: 'strawberry_milk' | 'classic_black' | 'matcha_latte' | 'taro_magic';
  iceLevel: 'none' | 'cool' | 'normal';
  sweetness: 'low' | 'half' | 'sweet';
  pearls: 'none' | 'tapioca' | 'golden' | 'rainbow_stars';
  whippedCream: boolean;
  toppings: string[];
  step: 'brew' | 'shake' | 'pour' | 'decoration' | 'review';
}

export interface TasteReviewResponse {
  reviewer: string;
  rating: number; // 1 to 5 hearts
  tasteReview: string;
  personalLetter: string;
  celebrationSlogan: string;
}

export const CAKE_FLAVORS = [
  { id: 'strawberry', name: 'Sweet Strawberry', color: 'bg-rose-300', text: 'text-rose-600', hue: 340, desc: 'Fluffy sponge cake layered with sweet alpine strawberries.' },
  { id: 'chocolate', name: 'Choco Delight', color: 'bg-amber-800', text: 'text-amber-800', hue: 25, desc: 'Creamy, rich Belgian chocolate mousse cake.' },
  { id: 'vanilla', name: 'Dreamy Vanilla', color: 'bg-amber-100', text: 'bg-yellow-700', hue: 50, desc: 'Classic golden vanilla bean sponge cake filled with cream.' },
  { id: 'matcha', name: 'Matcha Sunshine', color: 'bg-emerald-200', text: 'text-emerald-700', hue: 100, desc: 'Japanese green tea cake with a light and earthy whipped finish.' }
];

export const CAKE_SHAPES = [
  { id: 'circle', name: 'Round Meadow', desc: 'Classic elegant round shape' },
  { id: 'heart', name: 'Sweetheart Lov', desc: 'A gorgeous romantic heart' },
  { id: 'star', name: 'Stardust Wish', desc: 'A dreamy glowing star shape' },
  { id: 'kitty', name: 'Kitten Silhouette', desc: 'Authentic cute Hello Kitty head shape!' }
];

export const MACARON_COLORS = [
  { hex: '#ffccd5', name: 'Sweet Pink' },
  { hex: '#c5e2f7', name: 'Dream Blue' },
  { hex: '#cbf3d2', name: 'Mint Meadow' },
  { hex: '#fae19c', name: 'Honey Lemon' },
  { hex: '#e8dbfc', name: 'Amethyst Lilac' }
];

export const MACARON_FILLINGS = [
  { id: 'strawberry', name: 'Pink Berry Mousse', color: '#ff8ca3' },
  { id: 'chocolate', name: 'Dark Fudge Ganache', color: '#52341d' },
  { id: 'vanilla', name: 'Rich Cream Custard', color: '#fffae8' },
  { id: 'pistachio', name: 'Pistachio Matcha', color: '#8dbfa0' }
];

export const BOBA_BASES = [
  { id: 'strawberry_milk', name: 'Strawberry Milk Shake', color: 'bg-rose-200', waveColor: '#fecdd3' },
  { id: 'classic_black', name: 'Classic Brown Tea', color: 'bg-amber-700', waveColor: '#b45309' },
  { id: 'matcha_latte', name: 'Ceremonial Matcha', color: 'bg-emerald-300', waveColor: '#34d399' },
  { id: 'taro_magic', name: 'Dreamy Purple Taro', color: 'bg-purple-300', waveColor: '#c084fc' }
];
