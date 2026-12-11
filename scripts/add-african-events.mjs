import { drizzle } from "drizzle-orm/mysql2";
import { markets, outcomes } from "../drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

const africanEvents = [
  // AFCON 2025/2026
  {
    title: "Will Morocco win AFCON 2025?",
    description: "The Africa Cup of Nations 2025 is taking place in Morocco from December 21, 2025 to January 18, 2026. Morocco is the host nation and one of the favorites to win the tournament.",
    category: "football",
    region: "Morocco",
    resolutionDate: new Date("2026-01-18"),
    creatorId: 1,
  },
  {
    title: "Will Senegal reach the AFCON 2025 semifinals?",
    description: "Senegal faces Sudan in the Round of 16 on January 3, 2026. Will the defending champions make it to the semifinals?",
    category: "football",
    region: "Senegal",
    resolutionDate: new Date("2026-01-15"),
    creatorId: 1,
  },
  {
    title: "Will Nigeria qualify for World Cup 2026?",
    description: "Nigeria is competing in the African qualifiers for the 2026 FIFA World Cup. Will the Super Eagles secure their spot?",
    category: "football",
    region: "Nigeria",
    resolutionDate: new Date("2026-06-01"),
    creatorId: 1,
  },
  {
    title: "Will Egypt reach the World Cup 2026?",
    description: "Egypt is fighting for a place in the 2026 World Cup. Can the Pharaohs make it to North America?",
    category: "football",
    region: "Egypt",
    resolutionDate: new Date("2026-06-01"),
    creatorId: 1,
  },
  
  // Elections 2026
  {
    title: "Will the incumbent win Ghana's 2026 elections?",
    description: "Ghana is scheduled to hold presidential elections in 2026. Will the current ruling party retain power?",
    category: "elections",
    region: "Ghana",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will Benin's 2026 elections be held on schedule?",
    description: "Benin is expected to hold elections in 2026. Will they proceed as planned without postponement?",
    category: "elections",
    region: "Benin",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will Uganda's 2026 elections be internationally recognized?",
    description: "Uganda is set to hold general elections in 2026. Will international observers certify the results as free and fair?",
    category: "elections",
    region: "Uganda",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will South Africa's ANC lose its majority in 2026 local elections?",
    description: "South Africa may hold local elections in 2026. Will the African National Congress lose its majority for the first time?",
    category: "elections",
    region: "South Africa",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  
  // Music & Culture
  {
    title: "Will a Nigerian artist win Best Artist at AFRIMA 2026?",
    description: "The 9th All Africa Music Awards (AFRIMA) takes place in Lagos, Nigeria from January 7-11, 2026. Will a Nigerian artist win the top prize?",
    category: "music",
    region: "Nigeria",
    resolutionDate: new Date("2026-01-11"),
    creatorId: 1,
  },
  {
    title: "Will Burna Boy perform at AFRIMA 2026?",
    description: "AFRIMA 2026 is happening in Lagos. Will Grammy-winning artist Burna Boy perform at the ceremony?",
    category: "music",
    region: "Nigeria",
    resolutionDate: new Date("2026-01-11"),
    creatorId: 1,
  },
  {
    title: "Will a South African artist win Best Album at AFRIMA 2026?",
    description: "The All Africa Music Awards celebrates African music excellence. Will South Africa take home the Best Album award?",
    category: "music",
    region: "South Africa",
    resolutionDate: new Date("2026-01-11"),
    creatorId: 1,
  },
  {
    title: "Will Wizkid release a new album in 2026?",
    description: "Nigerian superstar Wizkid has been teasing new music. Will he release a full album in 2026?",
    category: "music",
    region: "Nigeria",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  
  // Politics & Economics
  {
    title: "Will Nigeria's inflation rate drop below 20% in 2026?",
    description: "Nigeria has been battling high inflation. Will the Central Bank succeed in bringing it below 20% by year-end?",
    category: "economics",
    region: "Nigeria",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will Kenya sign a new IMF deal in 2026?",
    description: "Kenya has been in discussions with the IMF for additional funding. Will a new agreement be signed this year?",
    category: "economics",
    region: "Kenya",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will the African Continental Free Trade Area reach 50 member states in 2026?",
    description: "The AfCFTA is expanding across Africa. Will it reach 50 ratifying member states by the end of 2026?",
    category: "politics",
    region: "Pan-African",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will Ethiopia's peace agreement hold through 2026?",
    description: "Ethiopia signed a peace agreement to end the Tigray conflict. Will it remain in effect throughout 2026?",
    category: "politics",
    region: "Ethiopia",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  
  // Sports (Other)
  {
    title: "Will an African team reach the World Cup 2026 quarterfinals?",
    description: "The 2026 FIFA World Cup will feature more African teams than ever. Will any make it to the quarterfinals?",
    category: "sports",
    region: "Pan-African",
    resolutionDate: new Date("2026-07-19"),
    creatorId: 1,
  },
  {
    title: "Will South Africa host the 2026 African Athletics Championships?",
    description: "South Africa is bidding to host major athletics events. Will they successfully host the 2026 African Championships?",
    category: "sports",
    region: "South Africa",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will Kenya win the most medals at the 2026 African Athletics Championships?",
    description: "Kenya has dominated African athletics for decades. Will they top the medal table again in 2026?",
    category: "sports",
    region: "Kenya",
    resolutionDate: new Date("2026-12-31"),
    creatorId: 1,
  },
  {
    title: "Will Egypt's Al Ahly win the CAF Champions League 2026?",
    description: "Al Ahly is Africa's most successful club. Will they win another CAF Champions League title in 2026?",
    category: "football",
    region: "Egypt",
    resolutionDate: new Date("2026-11-30"),
    creatorId: 1,
  },
];

async function addAfricanEvents() {
  console.log("Adding real African events to database...");
  
  for (const event of africanEvents) {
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
  
  console.log("\n✓ Finished adding African events!");
}

addAfricanEvents().catch(console.error);
