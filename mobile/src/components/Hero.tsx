import type { ComponentType } from 'react';
import { View } from 'react-native';
import type { Palette } from '@/lib/theme';

export type HeroProps = { slug: string; palette: Palette };
export type HeroRegistry = Readonly<Record<string, ComponentType<HeroProps>>>;

export const STORY_HEROES: HeroRegistry = {};
export const BATTLE_HEROES: HeroRegistry = {};

function Hero({ slug, palette, registry }: HeroProps & { registry: HeroRegistry }) {
  const Drawn = registry[slug];
  if (!Drawn) return null;
  return <View style={{ marginBottom: 14 }}><Drawn slug={slug} palette={palette} /></View>;
}

export function StoryHero({ slug, palette, registry = STORY_HEROES }: HeroProps & { registry?: HeroRegistry }) {
  return <Hero slug={slug} palette={palette} registry={registry} />;
}

export function BattleHero({ slug, palette, registry = BATTLE_HEROES }: HeroProps & { registry?: HeroRegistry }) {
  return <Hero slug={slug} palette={palette} registry={registry} />;
}
