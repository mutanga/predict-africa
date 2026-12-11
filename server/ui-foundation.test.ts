import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Router } from 'wouter';
import { readFileSync } from 'node:fs';
import { Brand } from '../client/src/components/Brand';
import AfricaIntelligenceMap from '../client/src/components/AfricaIntelligenceMap';
import { MarketCard, ProbabilityChart } from '../client/src/components/MarketCard';
import { demoMarkets } from '../client/src/lib/demoMarkets';
import { footballLeagues } from '../shared/footballLeagues';
import { commodityCatalog } from '../shared/commodities';
import { africaCountries, africaRegions } from '../client/src/lib/africaGeo';
import { isPublicStorageKey } from './_core/storageProxy';
const render=(child:ReturnType<typeof createElement>)=>renderToStaticMarkup(createElement(Router,{ssrPath:'/'},child));
describe('Future Signal interface foundations',()=>{
 it('renders scalable and accessible light, dark and standalone brand variants',()=>{
  for(const props of [{},{dark:true},{symbolOnly:true},{dark:true,symbolOnly:true}]){
   const html=renderToStaticMarkup(createElement(Brand,props));expect(html).toContain('<title');expect(html).toContain('predict.africa');expect(html).toContain('#FFD23F');expect(html).toContain('viewBox=');
  }
 });
 it('uses unique real geographic paths and five regional views',()=>{
  expect(africaCountries.length).toBe(55);expect(new Set(africaCountries.map(c=>c.code)).size).toBe(55);expect(africaRegions.length).toBe(5);expect(africaCountries.every(c=>c.path.length>0)).toBe(true);
 });
 it('shows geographic discovery without invented activity or representative claims',()=>{
  const html=render(createElement(AfricaIntelligenceMap,{variant:'section'}));expect(html).toContain('Activity data not yet available');expect(html).toContain('Demonstration view');expect(html).toContain('/countries/zimbabwe');expect(html).toContain('does not measure activity');
 });
 it('keeps the hero geography decorative rather than adding hidden interactive buttons',()=>{
  const html=render(createElement(AfricaIntelligenceMap,{variant:'hero'}));expect(html).not.toContain('role="button"');expect(html).toContain('role="img"');
 });
 it('retains nine original draft examples plus domestic league and commodity demonstrations with honest proposed sources and correctly mapped chart endpoints',()=>{
  expect(demoMarkets).toHaveLength(52);expect(new Set(demoMarkets.map(m=>m.id)).size).toBe(52);
  for(const m of demoMarkets){expect(m.probability).toBeGreaterThanOrEqual(0);expect(m.probability).toBeLessThanOrEqual(100);expect(m.history.at(-1)).toBe(m.probability);expect(m.criteria).toMatch(/draft|illustrative/i);expect(m.source.length).toBeGreaterThan(20);}
  expect(demoMarkets.find(m=>m.id==='africa-renewables-2030')?.probability).toBe(68);
 });
 it('renders separate title/outcome links and device bookmark controls without nested anchors',()=>{
  const html=render(createElement(MarketCard,{market:demoMarkets[0]}));expect(html).toContain('aria-pressed=');expect(html).toContain('Illustrative YES probability');expect(html).toContain('outcome=no');expect(html).toContain('unavailable');expect(html).not.toMatch(/<a[^>]*>[^<]*<a/);
 });
 it('labels probability history explicitly as demonstration data',()=>{
  const html=renderToStaticMarkup(createElement(ProbabilityChart,{history:[30,40,68]}));expect(html).toContain('Demonstration data');expect(html).toContain('68');
 });
 it('establishes all requested routes plus preserved legacy administration and analytics',()=>{
  const app=readFileSync(new URL('../client/src/App.tsx',import.meta.url),'utf8');
  for(const route of ['/','/markets','/markets/:slug','/discover','/categories/:slug','/countries/:slug','/intelligence','/community','/leaderboards','/portfolio','/wallet','/ai','/tournaments','/experts','/enterprise','/developers','/learn','/about','/help','/settings','/login','/register','/admin','/legal','/market/:id/analytics'])expect(app).toContain(`path="${route}"`);
 });
 it('provides responsive and reduced-motion design and an accessible zoomable viewport',()=>{
  const css=readFileSync(new URL('../client/src/phase1.css',import.meta.url),'utf8');expect(css).toContain('max-width:640px');expect(css).toContain('prefers-reduced-motion');expect(css).toContain('mobile-bottom-nav');
  const html=readFileSync(new URL('../client/index.html',import.meta.url),'utf8');expect(html).not.toContain('maximum-scale');expect(html).toContain('manifest.webmanifest');
 });
});
describe('strict public asset gateway',()=>{
 it('accepts only valid public storage keys and rejects traversal or private storage',()=>{
  expect(isPublicStorageKey('public/solar_753c8201.jpg')).toBe(true);
  for(const key of ['private/secret.txt','public/../private/a','public/%2e%2e/a','public/%252e%252e/a','public//a','public/a\\b','public/%00a','/public/a'])expect(isPublicStorageKey(key)).toBe(false);
 });
});


describe('translation-ready foundation',()=>{
 it('ships English only without pretending planned languages are translated',async()=>{const {locales,t}=await import('../client/src/lib/i18n');expect(locales.filter(x=>x.available).map(x=>x.code)).toEqual(['en']);expect(t('nav.markets')).toBe('Markets');});
 it('prepares Arabic right-to-left and ten locale entries',async()=>{const {locales,localeDirection}=await import('../client/src/lib/i18n');expect(locales).toHaveLength(10);expect(localeDirection('ar')).toBe('rtl');expect(localeDirection('en')).toBe('ltr');});
});
