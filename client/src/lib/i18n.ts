export const locales = [
 {code:'en',name:'English',direction:'ltr',available:true},
 {code:'fr',name:'Français',direction:'ltr',available:false},
 {code:'pt',name:'Português',direction:'ltr',available:false},
 {code:'ar',name:'العربية',direction:'rtl',available:false},
 {code:'sw',name:'Kiswahili',direction:'ltr',available:false},
 {code:'sn',name:'Shona',direction:'ltr',available:false},
 {code:'nd',name:'Ndebele',direction:'ltr',available:false},
 {code:'yo',name:'Yoruba',direction:'ltr',available:false},
 {code:'ha',name:'Hausa',direction:'ltr',available:false},
 {code:'am',name:'Amharic',direction:'ltr',available:false},
] as const;
export const englishMessages = {
 'nav.markets':'Markets','nav.discover':'Discover','nav.intelligence':'Intelligence','nav.community':'Community','nav.leaderboards':'Leaderboards',
 'nav.signin':'Sign In','nav.getStarted':'Get Started','practice.currency':'Predict Points','practice.noValue':'Predict Points have no monetary value.',
 'brand.tagline':'The Future Is a Collective Intelligence.',
} as const;
export type MessageKey=keyof typeof englishMessages;
/** Only English is shipped. Add reviewed catalogs before enabling a locale. */
export function t(key:MessageKey){return englishMessages[key];}
export function localeDirection(code:string){return locales.find(l=>l.code===code)?.direction??'ltr';}
