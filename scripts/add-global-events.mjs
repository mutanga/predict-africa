import { drizzle } from "drizzle-orm/mysql2";
import { markets, outcomes } from "../drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

const globalEvents = [
  // US Politics & Elections
  {
    title: "Will Democrats retake the US House in 2026 midterms?",
    description: "The 2026 US midterm elections are scheduled for November 3, 2026. Will the Democratic Party win a majority in the House of Representatives?",
    category: "elections",
    region: "United States",
    resolutionDate: new Date("2026-11-04"),
    creatorId: 1,
  },
  {
    title: "Will Republicans maintain Senate control after 2026 midterms?",
    description: "The US Senate has 34 seats up for election in 2026. Will the Republican Party maintain majority control?",
    category: "elections",
    region: "United States",
    resolutionDate: new Date("2026-11-04"),
    creatorId: 1,
  },
  {
    title: "Will Donald Trump announce 2028 presidential campaign in 2026?",
    description: "Will former President Trump officially announce his candidacy for the 2028 presidential election during 2026?",
    category: "politics",
    region: "United States",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will Gavin Newsom run for President in 2028?",
    description: "California Governor Gavin Newsom is considered a potential 2028 presidential candidate. Will he officially announce his candidacy in 2026?",
    category: "politics",
    region: "United States",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  
  // 2026 FIFA World Cup
  {
    title: "Will Brazil win the 2026 FIFA World Cup?",
    description: "The 2026 FIFA World Cup will be held across the United States, Canada, and Mexico from June 11 to July 19, 2026. Will Brazil win their 6th title?",
    category: "football",
    region: "Global",
    resolutionDate: new Date("2026-07-19"),
    creatorId: 1,
  },
  {
    title: "Will Argentina defend their World Cup title in 2026?",
    description: "Argentina won the 2022 World Cup. Will they successfully defend their title at the 2026 tournament?",
    category: "football",
    region: "Global",
    resolutionDate: new Date("2026-07-19"),
    creatorId: 1,
  },
  {
    title: "Will the USA reach the World Cup 2026 quarterfinals?",
    description: "As co-hosts of the 2026 World Cup, will the United States men's national team advance to the quarterfinals?",
    category: "football",
    region: "United States",
    resolutionDate: new Date("2026-07-10"),
    creatorId: 1,
  },
  {
    title: "Will Lionel Messi play in the 2026 World Cup?",
    description: "Messi will be 39 years old during the 2026 World Cup. Will he participate in the tournament?",
    category: "football",
    region: "Global",
    resolutionDate: new Date("2026-07-19"),
    creatorId: 1,
  },
  {
    title: "Will a European team win the 2026 World Cup?",
    description: "European teams have dominated recent World Cups. Will a European nation win the 2026 tournament held in North America?",
    category: "football",
    region: "Global",
    resolutionDate: new Date("2026-07-19"),
    creatorId: 1,
  },
  
  // 2026 Winter Olympics
  {
    title: "Will the USA win the most medals at 2026 Winter Olympics?",
    description: "The 2026 Winter Olympics will be held in Milan-Cortina, Italy from February 6-22, 2026. Will Team USA top the medal count?",
    category: "sports",
    region: "Global",
    resolutionDate: new Date("2026-02-22"),
    creatorId: 1,
  },
  {
    title: "Will Norway win the most gold medals at 2026 Winter Olympics?",
    description: "Norway has dominated recent Winter Olympics. Will they win the most gold medals at Milano Cortina 2026?",
    category: "sports",
    region: "Global",
    resolutionDate: new Date("2026-02-22"),
    creatorId: 1,
  },
  {
    title: "Will NHL players participate in 2026 Winter Olympics hockey?",
    description: "The NHL has confirmed participation. Will the world's best hockey players compete in the 2026 Olympic tournament?",
    category: "sports",
    region: "Global",
    resolutionDate: new Date("2026-02-22"),
    creatorId: 1,
  },
  
  // Technology & Business
  {
    title: "Will Bitcoin reach $150,000 in 2026?",
    description: "Bitcoin has seen significant volatility. Will BTC reach or exceed $150,000 USD at any point during 2026?",
    category: "other",
    region: "Global",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will Apple release a foldable iPhone in 2026?",
    description: "Rumors suggest Apple is developing a foldable iPhone. Will they officially release one in 2026?",
    category: "other",
    region: "Global",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will Tesla stock reach $500 per share in 2026?",
    description: "Tesla (TSLA) has been volatile. Will the stock price reach or exceed $500 per share at any point in 2026?",
    category: "other",
    region: "Global",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will OpenAI release GPT-5 in 2026?",
    description: "OpenAI continues to advance AI technology. Will they officially release GPT-5 or an equivalent next-generation model in 2026?",
    category: "other",
    region: "Global",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will SpaceX successfully land humans on Mars in 2026?",
    description: "Elon Musk has ambitious Mars colonization plans. Will SpaceX achieve a crewed Mars landing in 2026?",
    category: "other",
    region: "Global",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  
  // Entertainment
  {
    title: "Will Beyoncé win Album of the Year at 2027 Grammys?",
    description: "The 2027 Grammy Awards will recognize 2026 releases. Will Beyoncé win Album of the Year if she releases an album in 2026?",
    category: "music",
    region: "Global",
    resolutionDate: new Date("2027-02-28"),
    creatorId: 1,
  },
  {
    title: "Will Taylor Swift release a new album in 2026?",
    description: "Taylor Swift has been prolific with releases. Will she release a new studio album in 2026?",
    category: "music",
    region: "Global",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will 'Avengers: Secret Wars' be the highest-grossing film of 2026?",
    description: "Marvel's 'Avengers: Secret Wars' is scheduled for 2026. Will it become the year's highest-grossing film worldwide?",
    category: "celebs",
    region: "Global",
    resolutionDate: new Date("2027-01-15"),
    creatorId: 1,
  },
  {
    title: "Will a superhero film win Best Picture at 2027 Oscars?",
    description: "Superhero films dominate box office but rarely win Best Picture. Will one win at the 2027 Academy Awards?",
    category: "celebs",
    region: "Global",
    resolutionDate: new Date("2027-03-31"),
    creatorId: 1,
  },
  
  // Global Economics
  {
    title: "Will US inflation drop below 2% in 2026?",
    description: "The Federal Reserve targets 2% inflation. Will US CPI inflation fall below 2% at any point in 2026?",
    category: "other",
    region: "United States",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will the Federal Reserve cut interest rates in 2026?",
    description: "The Fed has maintained higher rates. Will they implement at least one rate cut during 2026?",
    category: "other",
    region: "United States",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will global GDP growth exceed 3% in 2026?",
    description: "The IMF forecasts global economic growth. Will worldwide GDP growth exceed 3% for the full year 2026?",
    category: "other",
    region: "Global",
    resolutionDate: new Date("2027-01-31"),
    creatorId: 1,
  },
  {
    title: "Will China's GDP growth exceed 5% in 2026?",
    description: "China's economy has been slowing. Will their GDP growth rate exceed 5% for the full year 2026?",
    category: "other",
    region: "China",
    resolutionDate: new Date("2027-01-31"),
    creatorId: 1,
  },
  
  // Additional High-Profile Events
  {
    title: "Will King Charles III visit the United States in 2026?",
    description: "King Charles has made limited international visits. Will he make an official state visit to the US in 2026?",
    category: "politics",
    region: "United Kingdom",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will there be a UK general election in 2026?",
    description: "The UK must hold elections by January 2025, but could call early elections. Will a general election occur in 2026?",
    category: "elections",
    region: "United Kingdom",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will India surpass China in population growth rate in 2026?",
    description: "India recently became the world's most populous nation. Will India's population growth rate exceed China's in 2026?",
    category: "other",
    region: "Global",
    resolutionDate: new Date("2027-01-31"),
    creatorId: 1,
  },
  {
    title: "Will renewable energy exceed 50% of global electricity in 2026?",
    description: "Renewable energy is growing rapidly. Will renewables generate over 50% of global electricity production in 2026?",
    category: "other",
    region: "Global",
    resolutionDate: new Date("2027-01-31"),
    creatorId: 1,
  },
];

async function addGlobalEvents() {
  console.log("Adding high-volume global events to database...");
  
  for (const event of globalEvents) {
    try {
      const [market] = await db.insert(markets).values(event).$returningId();
      console.log(`✓ Added: ${event.title}`);
      
      // Add Yes/No outcomes for each market
      await db.insert(outcomes).values([
        {
          marketId: market.id,
          name: "Yes",
          probability: 50,
        },
        {
          marketId: market.id,
          name: "No",
          probability: 50,
        },
      ]);
    } catch (error) {
      console.error(`✗ Failed to add: ${event.title}`, error.message);
    }
  }
  
  console.log(`\n✓ Finished adding ${globalEvents.length} global events!`);
}

addGlobalEvents().catch(console.error);
