import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../client/src/phase1.css', import.meta.url), 'utf8');
const home = readFileSync(new URL('../client/src/pages/Home.tsx', import.meta.url), 'utf8');

const ruleBlocks = (selector: string, source = css) =>
  [...source.matchAll(new RegExp(`\\${selector}\\{([^}]*)\\}`, 'g'))].map((match) => match[1]);

const mobileCss = css.match(/@media\(max-width:640px\)\{([\s\S]*?)(?=@media\(|$)/)?.[1] ?? '';

describe('homepage alignment regressions', () => {
  it('keeps every forecast preview rule block geometrically unrotated', () => {
    const blocks = ruleBlocks('.forecast-preview');
    expect(blocks.length).toBeGreaterThan(0);
    for (const block of blocks) {
      const transform = block.match(/(?:^|;)transform:\s*([^;]+)/)?.[1].trim();
      expect(transform === undefined || transform === 'none').toBe(true);
      expect(block).not.toMatch(/(?:rotate|skew|perspective)\s*\(/i);
    }
  });

  it('keeps every points card rule block geometrically unrotated', () => {
    const blocks = ruleBlocks('.points-card');
    expect(blocks.length).toBeGreaterThan(0);
    for (const block of blocks) {
      const transform = block.match(/(?:^|;)transform:\s*([^;]+)/)?.[1].trim();
      expect(transform === undefined || transform === 'none').toBe(true);
      expect(block).not.toMatch(/(?:rotate|skew|perspective)\s*\(/i);
    }
  });

  it('centers the mobile forecast and removes asymmetric points-card margins', () => {
    const forecast = ruleBlocks('.forecast-preview', mobileCss).join(';');
    const points = ruleBlocks('.points-card', mobileCss).join(';');
    expect(forecast).toContain('margin-left:0');
    expect(forecast).not.toMatch(/margin-left:(?!0(?:px)?(?:;|$))/);
    expect(points).toMatch(/margin-inline:0(?:;|$)/);
    expect(points).not.toMatch(/margin-(?:left|right):/);
  });

  it('uses shrinkable hero columns and top alignment', () => {
    const hero = ruleBlocks('.hero-inner')[0];
    const visual = ruleBlocks('.hero-visual')[0];
    expect(hero).toMatch(/grid-template-columns:minmax\(0,1\.04fr\) minmax\(0,1fr\)/);
    expect(hero).toContain('align-items:start');
    expect(visual).toContain('align-items:flex-start');
    const practice = ruleBlocks('.practice-section')[0];
    expect(practice).toContain('align-items:start');
    expect(practice).toMatch(/grid-template-columns:minmax\(0,\.9fr\) minmax\(0,1\.1fr\)/);
  });

  it('preserves the homepage period and outcome controls', () => {
    expect(home).toContain("useState('1M')");
    expect(home).toContain("useState<'yes'|'no'>('yes')");
    expect(home).toContain("['1W','1M','3M','ALL'].map");
    expect(home).toContain('setPeriod(x)');
    expect(home).toContain("setOutcome('yes')");
    expect(home).toContain("setOutcome('no')");
    expect(home).toContain('aria-pressed={period===x}');
    expect(home).toContain("aria-pressed={outcome==='yes'}");
    expect(home).toContain("aria-pressed={outcome==='no'}");
  });
});
