import { lazy, Suspense } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, useRoute, Link } from 'wouter';
import ErrorBoundary from './components/ErrorBoundary';
import { ThemeProvider } from './contexts/ThemeContext';
import { SiteLayout } from './components/SiteLayout';
import AfricaIntelligenceMap from './components/AfricaIntelligenceMap';
import Home from './pages/Home';
const MarketDetail = lazy(()=>import('./pages/MarketDetail'));
const CreateMarket = lazy(()=>import('./pages/CreateMarket'));
import Wallet from './pages/Wallet';
const Profile = lazy(()=>import('./pages/Profile'));
const Admin = lazy(()=>import('./pages/Admin'));
const AdminResolve = lazy(()=>import('./pages/AdminResolve'));
const MarketAnalytics = lazy(()=>import('./pages/MarketAnalytics'));
const PlatformAnalytics = lazy(()=>import('./pages/PlatformAnalytics'));
import NotFound from './pages/NotFound';
import { MarketExplorer, DemoMarketDetail, FoundationPage, EnterprisePage, PointsPortfolio, LeaderboardFoundation, LoginPage, SettingsPage } from './pages/PhasePages';
import { getAfricaCountry } from './lib/africaGeo';
import { ArrowUpRight } from 'lucide-react';

const page=(Component:React.ComponentType,legacy=false)=>()=> <SiteLayout legacy={legacy}><Component/></SiteLayout>;
const foundation=(kind:string)=>()=> <SiteLayout><FoundationPage kind={kind}/></SiteLayout>;
function CountryPage(){const [,params]=useRoute('/countries/:slug');if(!getAfricaCountry(params?.slug||''))return <SiteLayout><div className="phase-container py-16"><h1 className="section-title">Country not found.</h1><p className="muted my-5">Choose a country from the Africa Intelligence map.</p><Link href="/intelligence" className="btn-primary">Explore Africa Intelligence</Link></div></SiteLayout>;return <SiteLayout><div className="phase-container py-12"><div className="eyebrow">AFRICA INTELLIGENCE · GEOGRAPHIC FOUNDATION</div><h1 className="section-title mb-5">A country. Many perspectives.</h1><p className="muted text-sm mb-8 max-w-2xl leading-relaxed">Explore demonstration questions by country. Economic, political, agricultural and climate activity views will become available only with verified information and sufficient participation.</p><AfricaIntelligenceMap selectedCountry={params?.slug}/><Link className="btn-outline mt-8" href={`/markets?country=${encodeURIComponent((params?.slug||'').replace(/-/g,' '))}`}>Explore country questions <ArrowUpRight size={15}/></Link></div></SiteLayout>;}
function IntelligencePage(){return <SiteLayout><div className="phase-container py-12"><div className="eyebrow">AFRICA INTELLIGENCE</div><h1 className="section-title mb-5">What Does Africa Think?</h1><p className="muted text-sm mb-8 leading-relaxed max-w-2xl">A geographic foundation for Africa's forecasting network. Country-level activity is not yet available. No inference about national public opinion should be drawn from this preview.</p><AfricaIntelligenceMap/><Link href="/analytics" className="btn-outline mt-8">Existing platform analytics <ArrowUpRight size={15}/></Link></div></SiteLayout>;}
function Router(){return <Switch>
 <Route path="/" component={page(Home)}/>
 <Route path="/markets" component={page(MarketExplorer)}/>
 <Route path="/markets/:slug" component={page(DemoMarketDetail)}/>
 <Route path="/categories/:slug" component={page(MarketExplorer)}/>
 <Route path="/countries/:slug" component={CountryPage}/>
 <Route path="/discover" component={foundation('discover')}/>
 <Route path="/intelligence" component={IntelligencePage}/>
 <Route path="/community" component={foundation('community')}/>
 <Route path="/leaderboards" component={page(LeaderboardFoundation)}/>
 <Route path="/leaderboard" component={page(LeaderboardFoundation)}/>
 <Route path="/portfolio" component={page(PointsPortfolio)}/>
 <Route path="/wallet" component={page(Wallet)}/>
 <Route path="/ai" component={foundation('ai')}/>
 <Route path="/tournaments" component={foundation('tournaments')}/>
 <Route path="/experts" component={foundation('experts')}/>
 <Route path="/enterprise" component={page(EnterprisePage)}/>
 <Route path="/developers" component={foundation('developers')}/>
 <Route path="/learn" component={foundation('learn')}/>
 <Route path="/about" component={foundation('about')}/>
 <Route path="/help" component={foundation('help')}/>
 <Route path="/legal" component={foundation('legal')}/>
 <Route path="/settings" component={page(SettingsPage)}/>
 <Route path="/login" component={page(LoginPage)}/>
 <Route path="/register" component={page(LoginPage)}/>
 <Route path="/market/:id/analytics" component={page(MarketAnalytics,true)}/>
 <Route path="/market/:id" component={page(MarketDetail,true)}/>
 <Route path="/create-market" component={page(CreateMarket,true)}/>
 <Route path="/profile" component={page(Profile,true)}/>
 <Route path="/analytics" component={page(PlatformAnalytics,true)}/>
 <Route path="/admin/resolve/:id" component={page(AdminResolve,true)}/>
 <Route path="/admin" component={page(Admin,true)}/>
 <Route component={page(NotFound)}/>
 </Switch>;}
export default function App(){return <ErrorBoundary><ThemeProvider defaultTheme="light" switchable><TooltipProvider><Toaster/><Suspense fallback={<div className="phase-container py-16 muted" role="status">Loading your forecasting workspace…</div>}><Router/></Suspense></TooltipProvider></ThemeProvider></ErrorBoundary>;}
