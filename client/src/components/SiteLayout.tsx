import { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Search, Sun, Moon, Bell, Globe2, ChevronDown, ArrowUpRight, Menu, X, Home, Compass, ChartNoAxesCombined, UserRound, LayoutGrid } from 'lucide-react';
import { useAuth } from '@/_core/hooks/useAuth';
import { useTheme } from '@/contexts/ThemeContext';
import { trpc } from '@/lib/trpc';
import { Brand } from './Brand';
import { t } from '@/lib/i18n';
import { getDemoMarket } from '@/lib/demoMarkets';
import { demoSocialImages } from '@/lib/demoSocialImages';

export const categories = ['Trending', 'Politics', 'Football', 'Economy', 'Agriculture', 'Commodities', 'Crypto', 'Energy', 'Weather', 'Technology', 'Business', 'Global'];
const primaryNav = [[t('nav.markets'),'/markets'],[t('nav.discover'),'/discover'],[t('nav.intelligence'),'/intelligence'],[t('nav.community'),'/community'],[t('nav.leaderboards'),'/leaderboards']];
const titles: Record<string,string> = {'/':'Africa, What Happens Next?','/markets':'Explore Markets','/discover':'Discover','/intelligence':'Africa Intelligence','/community':'Community','/leaderboards':'Forecaster Rankings','/portfolio':'Your Portfolio','/wallet':'Predict Points Wallet','/ai':'Predict Intelligence','/enterprise':'Enterprise Forecasting','/learn':'Learning Centre','/about':'Our Mission','/help':'Help Centre','/settings':'Settings','/login':'Sign In','/register':'Start Predicting Free','/legal':'Trust & Transparency'};
export function SiteLayout({children, legacy=false}: {children: React.ReactNode; legacy?: boolean}) {
  const [location, navigate] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [popover, setPopover] = useState<string|null>(null);
  const balance = trpc.points.balance.useQuery(undefined, {enabled:isAuthenticated, retry:false, refetchOnWindowFocus:false});
  useEffect(() => {
    setMobileOpen(false); setSearchOpen(false); setPopover(null);
    window.scrollTo({top:0, behavior:'instant'});
    if(window.location.hash) setTimeout(()=>document.getElementById(window.location.hash.slice(1))?.scrollIntoView(),150);
    const market = location.startsWith('/markets/') ? getDemoMarket(location.split('/')[2]) : undefined;
    const title = market?.title || (location === '/categories/football' ? 'African & European Football Leagues' : location === '/categories/commodities' ? 'Commodities: Metals, Energy & Agriculture' : titles[location]) || 'Collective Intelligence';
    const description = market ? `Demonstration question: ${market.title} Explore a draft forecasting example using free Predict Points. Illustrative probability, not live market data.` : `${title}. Explore Predict.Africa's collective-intelligence and free forecasting practice platform. Predict Points have no monetary value.`;
    document.querySelector('meta[name="description"]')?.setAttribute('content',description);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content',description);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content',`https://predict.africa${location}`);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content',`${title} | predict.africa`);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content',description);
    const image = (market && demoSocialImages[market.id]) || '/manus-storage/public/predict-africa-profile-icon_5dabcadb.png';
    document.querySelector('meta[property="og:image"]')?.setAttribute('content',`https://predict.africa${image}`);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute('content',`https://predict.africa${image}`);
    document.title = `${title} | predict.africa`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://predict.africa${location}`);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  }, [location]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {if(e.key==='Escape'){setSearchOpen(false);setPopover(null);setMobileOpen(false);}};
    document.documentElement.dataset.lowBandwidth=localStorage.getItem('predict-low-bandwidth')==='true'?'true':'false';
    const preferences=()=>{document.documentElement.dataset.lowBandwidth=localStorage.getItem('predict-low-bandwidth')==='true'?'true':'false';};
    window.addEventListener('predict-settings-changed',preferences);
    document.addEventListener('keydown',close); return () => {document.removeEventListener('keydown',close);window.removeEventListener('predict-settings-changed',preferences);};
  }, []);
  useEffect(()=>{
    if(!searchOpen)return;
    const previous=document.activeElement as HTMLElement|null;
    const overflow=document.body.style.overflow;document.body.style.overflow='hidden';
    const trap=(e:KeyboardEvent)=>{if(e.key!=='Tab')return;const items=Array.from(document.querySelectorAll<HTMLElement>('.search-dialog button,.search-dialog input,.search-dialog a'));const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}};
    document.addEventListener('keydown',trap);return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',trap);previous?.focus();};
  },[searchOpen]);
  return <div className="site-shell">
    <a href="#main-content" className="skip-link">Skip to content</a>
    <header className="site-header">
      <div className="phase-container header-inner">
        <Link href="/" className="brand-link" aria-label="predict.africa home"><Brand dark={theme==='dark'} /></Link>
        <nav className="desktop-nav" aria-label="Main navigation">{primaryNav.map(([label,href])=><Link key={href} href={href} className={location===href?'active':''}>{label}</Link>)}</nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search markets" onClick={()=>setSearchOpen(true)}><Search size={18}/></button>
          <div className="popover-host language-control"><button className="icon-button language-button" aria-label="Choose language" aria-expanded={popover==='language'} onClick={()=>setPopover(popover==='language'?null:'language')}><Globe2 size={16}/><span>EN</span><ChevronDown size={12}/></button>{popover==='language'&&<div className="header-popover"><strong>Language</strong><p>English is available.</p><p className="muted">French, Portuguese, Arabic, Swahili, Shona, Ndebele, Yoruba, Hausa and Amharic are planned.</p><Link href="/settings">Language & accessibility <ArrowUpRight size={14}/></Link></div>}</div>
          <button className="icon-button theme-toggle" aria-label={theme==='light'?'Switch to dark mode':'Switch to light mode'} onClick={toggleTheme}>{theme==='light'?<Moon size={17}/>:<Sun size={17}/>}</button>
          <div className="popover-host notification-control"><button className="icon-button" aria-label="Notifications" aria-expanded={popover==='notifications'} onClick={()=>setPopover(popover==='notifications'?null:'notifications')}><Bell size={17}/></button>{popover==='notifications'&&<div className="header-popover"><strong>You're all caught up.</strong><p>No notifications to show. Market alerts are planned for a later phase.</p></div>}</div>
          {isAuthenticated?<><Link className="wallet-chip" href="/wallet">{balance.isPending?'…':balance.isError?'Wallet':`${(balance.data?.amount??0).toLocaleString()} PP`}</Link><div className="popover-host"><button className="profile-avatar" onClick={()=>setPopover(popover==='profile'?null:'profile')} aria-label="Open profile menu" aria-expanded={popover==='profile'}>{user?.name?.slice(0,1)||'P'}</button>{popover==='profile'&&<div className="header-popover profile-menu"><strong>{user?.name||'Your account'}</strong><Link href="/portfolio">Portfolio</Link><Link href="/profile">Forecasting profile</Link><Link href="/settings">Settings</Link>{user?.role==='admin'&&<Link href="/admin">Administration</Link>}<button onClick={()=>void logout()}>Sign out</button></div>}</div></>:<><Link href="/login" className="signin-link">Sign In</Link><Link href="/register" className="btn-primary header-cta">Get Started <ArrowUpRight size={14}/></Link></>}
          <button className="icon-button mobile-menu-trigger" onClick={()=>setMobileOpen(!mobileOpen)} aria-label={mobileOpen?'Close menu':'Open menu'} aria-expanded={mobileOpen}>{mobileOpen?<X size={20}/>:<Menu size={20}/>}</button>
        </div>
      </div>
      {mobileOpen&&<nav className="mobile-drawer" aria-label="Expanded navigation">{primaryNav.map(([label,href])=><Link key={href} href={href}>{label}</Link>)}<Link href="/enterprise">Enterprise</Link><Link href="/settings">Settings & languages</Link><Link href={isAuthenticated?'/portfolio':'/login'}>{isAuthenticated?'Portfolio':'Sign in'}</Link></nav>}
      <div className="category-nav"><div className="phase-container category-inner"><nav aria-label="Market categories">{categories.map((category,i)=><Link key={category} href={i===0?'/markets':`/categories/${category.toLowerCase()}`} className={i===0&&location==='/'?'active':''}>{i===0&&<span className="signal-dot"/>}{category}</Link>)}</nav><div className="region-filter"><Globe2 size={14}/><select aria-label="Filter by region" value="" onChange={e=>navigate(`/markets?region=${encodeURIComponent(e.target.value)}`)}><option value="">All regions</option>{['Southern Africa','East Africa','West Africa','Central Africa','North Africa','Europe','Global'].map(x=><option key={x}>{x}</option>)}</select></div></div></div>
    </header>
    <main id="main-content" className={legacy?'legacy-page':''}>{legacy&&<div className="legacy-notice">Historical practice workspace · Existing records retained. LC = historical legacy credits, separate from Predict Points. No deposits, withdrawals or cash value.</div>}{children}</main>
    <Footer />
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">{[[Home,'Home','/'],[LayoutGrid,'Markets','/markets'],[Compass,'Discover','/discover'],[ChartNoAxesCombined,'Portfolio','/portfolio'],[UserRound,'Profile','/profile']].map(([Icon,label,href])=>{const C=Icon as typeof Home; return <Link key={String(href)} href={String(href)} className={location===href?'active':''}><C size={20}/><span>{String(label)}</span></Link>;})}</nav>
    {searchOpen&&<div className="search-overlay" role="presentation" onClick={()=>setSearchOpen(false)}><div className="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-title" onClick={e=>e.stopPropagation()}><div className="flex items-center justify-between mb-5"><h2 id="search-title">Find your next question.</h2><button className="icon-button" aria-label="Close search" onClick={()=>setSearchOpen(false)}><X size={20}/></button></div><form onSubmit={e=>{e.preventDefault();navigate(`/markets?q=${encodeURIComponent(query)}`);setSearchOpen(false);}}><div className="search-field"><Search size={19}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search markets, countries or topics" aria-label="Search query"/><button className="btn-primary" type="submit">Search</button></div></form><p className="muted mt-4 text-sm">Explore economy, football, climate and the questions shaping Africa.</p><div className="search-suggestions">{['Zimbabwe','Renewable energy','Football','Bitcoin'].map(x=><Link key={x} href={`/markets?q=${encodeURIComponent(x)}`}>{x}<ArrowUpRight size={13}/></Link>)}</div></div></div>}
  </div>;
}
function Footer(){
 const {theme}=useTheme();
 const groups = [
  ['Platform',[['Explore Markets','/markets'],['Categories','/discover'],['Leaderboards','/leaderboards'],['Community','/community'],['Predict Intelligence','/ai']]],
  ['Solutions',[['Enterprise Forecasting','/enterprise'],['Research','/intelligence'],['Developers','/developers'],['Data & Analytics','/analytics']]],
  ['Company',[['About Us','/about'],['Our Mission','/about#mission'],['Careers','/about'],['Contact','/enterprise'],['Blog','/discover']]],
  ['Resources',[['Help Centre','/help'],['Learning Centre','/learn'],['Market Rules','/legal#resolution'],['FAQs','/help#faqs'],['API Documentation','/developers']]],
  ['Legal',[['Terms of Service','/legal#terms'],['Privacy Policy','/legal#privacy'],['Responsible Participation','/legal#responsible'],['Cookie Policy','/legal#cookies'],['Regulatory Information','/legal#regulatory']]]
 ] as const;
 return <footer className="site-footer"><div className="phase-container"><div className="footer-top"><div><Link href="/" aria-label="predict.africa home"><Brand dark={theme==='dark'} /></Link><p>The Future Is a Collective Intelligence.</p></div><span className="footer-tagline">Built for Africa.<br/><strong>Connected to the World.</strong></span></div><div className="footer-grid">{groups.map(([title,links])=><div key={title}><h3>{title}</h3>{links.map(([label,href])=><Link key={label} href={href}>{label}</Link>)}</div>)}</div><div className="footer-bottom"><span>© {new Date().getFullYear()} predict.africa</span><p>Predict Points are free, non-transferable and non-redeemable. No monetary value.</p><span>Android & iOS · Planned</span></div></div></footer>;
}
