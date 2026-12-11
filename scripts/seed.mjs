import { drizzle } from "drizzle-orm/mysql2";
import { markets, outcomes, balances, userStats } from "../drizzle/schema.js";

const db = drizzle(process.env.DATABASE_URL);

async function seed() {
  console.log("Seeding database...");

  // Sample markets
  const sampleMarkets = [
    {
      title: "Will Nigeria win AFCON 2025?",
      description: "Nigeria's Super Eagles are competing in the 2025 Africa Cup of Nations. This market resolves to YES if Nigeria wins the tournament, NO otherwise.",
      category: "football",
      region: "Nigeria",
      status: "open",
      resolutionDate: new Date("2025-02-15"),
      creatorId: 1,
      liquidity: 50000, // $500
      totalVolume: 12000, // $120
      fee: 200, // 2%
    },
    {
      title: "Will Burna Boy release a new album in 2025?",
      description: "African Giant Burna Boy has been teasing new music. This market resolves to YES if he releases a full studio album in 2025.",
      category: "music",
      region: "Nigeria",
      status: "open",
      resolutionDate: new Date("2025-12-31"),
      creatorId: 1,
      liquidity: 30000, // $300
      totalVolume: 8500, // $85
      fee: 200,
    },
    {
      title: "Will Kenya's GDP grow by more than 5% in 2025?",
      description: "Based on official government statistics, will Kenya's GDP growth exceed 5% for the year 2025?",
      category: "politics",
      region: "Kenya",
      status: "open",
      resolutionDate: new Date("2026-01-31"),
      creatorId: 1,
      liquidity: 75000, // $750
      totalVolume: 25000, // $250
      fee: 200,
    },
    {
      title: "Will South Africa host the 2027 Rugby World Cup?",
      description: "South Africa is bidding to host the 2027 Rugby World Cup. This resolves YES if they are officially awarded the hosting rights.",
      category: "sports",
      region: "South Africa",
      status: "open",
      resolutionDate: new Date("2025-06-30"),
      creatorId: 1,
      liquidity: 40000, // $400
      totalVolume: 15000, // $150
      fee: 200,
    },
    {
      title: "Will Ghana's presidential election be held on time in 2025?",
      description: "Ghana is scheduled to hold presidential elections. This resolves YES if elections occur within the scheduled timeframe.",
      category: "elections",
      region: "Ghana",
      status: "open",
      resolutionDate: new Date("2025-12-31"),
      creatorId: 1,
      liquidity: 60000, // $600
      totalVolume: 20000, // $200
      fee: 200,
    },
    {
      title: "Will Wizkid collaborate with Drake in 2025?",
      description: "Will Nigerian superstar Wizkid release a new song featuring Drake in 2025?",
      category: "music",
      region: "Nigeria",
      status: "open",
      resolutionDate: new Date("2025-12-31"),
      creatorId: 1,
      liquidity: 25000, // $250
      totalVolume: 9000, // $90
      fee: 200,
    },
  ];

  for (const market of sampleMarkets) {
    const result = await db.insert(markets).values(market);
    const marketId = Number(result[0].insertId);
    console.log(`Created market: ${market.title} (ID: ${marketId})`);

    // Create binary outcomes for each market
    await db.insert(outcomes).values([
      {
        marketId,
        name: "YES",
        probability: 5500, // 55%
        totalShares: 0,
      },
      {
        marketId,
        name: "NO",
        probability: 4500, // 45%
        totalShares: 0,
      },
    ]);
    console.log(`  Added YES/NO outcomes`);
  }

  console.log("\nSeeding completed successfully!");
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
