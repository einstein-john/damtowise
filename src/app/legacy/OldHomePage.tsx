import React from 'react';
import { Hero } from './Hero';
import { About } from './About';
import { TechStack } from './TechStack';
import { Projects } from './Projects';

export function OldHomePage({ onContact }: { onContact: () => void }) {
  return (
    <>
      <Hero onContact={onContact} />
      <About />
      <TechStack />
      <Projects />
    </>
  );
}
