import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { enterpriseRouter, foundationRouter, pointsRouter } from "./phase1";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  points: pointsRouter,
  enterprise: enterpriseRouter,
  foundation: foundationRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Markets router
  markets: router({
    list: publicProcedure
      .input(z.object({
        category: z.string().optional(),
        region: z.string().optional(),
        status: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        const { getAllMarkets } = await import('./db');
        return getAllMarkets(input);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const { getMarketById } = await import('./db');
        return getMarketById(input.id);
      }),
    
    getOutcomes: publicProcedure
      .input(z.object({ marketId: z.number() }))
      .query(async ({ input }) => {
        const { getMarketOutcomes } = await import('./db');
        return getMarketOutcomes(input.marketId);
      }),
    
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(5),
        description: z.string().min(10),
        category: z.enum(["football", "elections", "sports", "politics", "music", "celebs", "other"]),
        region: z.string().optional(),
        resolutionDate: z.date(),
        outcomes: z.array(z.string()).min(2),
      }))
      .mutation(async ({ ctx, input }) => {
        const { createMarket, createOutcome, createOrUpdateUserStats, getUserStats } = await import('./db');
        
        // Create market
        const marketResult = await createMarket({
          title: input.title,
          description: input.description,
          category: input.category,
          region: input.region,
          resolutionDate: input.resolutionDate,
          creatorId: ctx.user.id,
        });
        
        const marketId = Number(marketResult[0].insertId);
        
        // Create outcomes with equal probabilities
        const probability = Math.floor(10000 / input.outcomes.length);
        for (const outcomeName of input.outcomes) {
          await createOutcome({
            marketId,
            name: outcomeName,
            probability,
          });
        }
        
        // Update user stats
        const stats = await getUserStats(ctx.user.id);
        await createOrUpdateUserStats(ctx.user.id, {
          marketsCreated: (stats?.marketsCreated || 0) + 1,
        });
        
        return { marketId };
      }),
    
    getComments: publicProcedure
      .input(z.object({ marketId: z.number() }))
      .query(async ({ input }) => {
        const { getMarketComments } = await import('./db');
        const comments = await getMarketComments(input.marketId);
        
        // Fetch user details for each comment
        const commentsWithUsers = await Promise.all(
          comments.map(async (comment) => {
            const { users } = await import('../drizzle/schema');
            const db = await import('./db').then(m => m.getDb());
            if (!db) return { ...comment, user: null };
            
            const { eq } = await import('drizzle-orm');
            const userResult = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.id, comment.userId)).limit(1);
            const user = userResult.length > 0 ? { id: userResult[0].id, name: userResult[0].name } : null;
            
            return { ...comment, user };
          })
        );
        
        return commentsWithUsers;
      }),
    
    addComment: protectedProcedure
      .input(z.object({
        marketId: z.number(),
        content: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const { createComment } = await import('./db');
        return createComment({
          marketId: input.marketId,
          userId: ctx.user.id,
          content: input.content,
        });
      }),
  }),
  
  // Positions router
  positions: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getUserPositions } = await import('./db');
      return getUserPositions(ctx.user.id);
    }),
    
    buy: protectedProcedure
      .input(z.object({
        marketId: z.number(),
        outcomeId: z.number(),
        shares: z.number().positive(),
        price: z.number().positive(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { getUserBalance, createOrUpdateBalance, getUserPositionInMarket, createOrUpdatePosition, createTransaction } = await import('./db');
        
        const balance = await getUserBalance(ctx.user.id);
        const currentBalance = balance?.amount || 0;
        const totalCost = input.shares * input.price;
        
        if (currentBalance < totalCost) {
          throw new Error('Insufficient balance');
        }
        
        // Update balance
        const newBalance = currentBalance - totalCost;
        await createOrUpdateBalance(ctx.user.id, newBalance);
        
        // Update position
        const existingPosition = await getUserPositionInMarket(ctx.user.id, input.marketId, input.outcomeId);
        
        if (existingPosition) {
          const newShares = existingPosition.shares + input.shares;
          const newTotalInvested = existingPosition.totalInvested + totalCost;
          const newAveragePrice = Math.floor(newTotalInvested / newShares);
          
          await createOrUpdatePosition({
            userId: ctx.user.id,
            marketId: input.marketId,
            outcomeId: input.outcomeId,
            shares: newShares,
            averagePrice: newAveragePrice,
            totalInvested: newTotalInvested,
          });
        } else {
          await createOrUpdatePosition({
            userId: ctx.user.id,
            marketId: input.marketId,
            outcomeId: input.outcomeId,
            shares: input.shares,
            averagePrice: input.price,
            totalInvested: totalCost,
          });
        }
        
        // Record transaction
        await createTransaction({
          userId: ctx.user.id,
          type: 'buy',
          amount: totalCost,
          marketId: input.marketId,
          outcomeId: input.outcomeId,
          shares: input.shares,
          price: input.price,
          balanceBefore: currentBalance,
          balanceAfter: newBalance,
          description: `Bought ${input.shares} shares`,
        });
        
        return { success: true };
      }),
  }),
  
  // Wallet router
  wallet: router({
    balance: protectedProcedure.query(async ({ ctx }) => {
      const { getUserBalance } = await import('./db');
      const balance = await getUserBalance(ctx.user.id);
      return balance || { userId: ctx.user.id, amount: 0 };
    }),
    
    transactions: protectedProcedure.query(async ({ ctx }) => {
      const { getUserTransactions } = await import('./db');
      return getUserTransactions(ctx.user.id);
    }),
    
    deposit: protectedProcedure
      .input(z.object({ amount: z.number().positive() }))
      .mutation(() => {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Deposits are disabled in Phase 1. Predict Points are free and have no monetary value.",
        });
      }),
  }),
  
  // Profile router
  profile: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      const { getUserStats } = await import('./db');
      const stats = await getUserStats(ctx.user.id);
      return stats || {
        userId: ctx.user.id,
        totalProfitLoss: 0,
        totalTrades: 0,
        marketsCreated: 0,
        correctPredictions: 0,
        totalPredictions: 0,
        reputation: 0,
      };
    }),
  }),
  
  // Resolution router (admin only)
  resolution: router({  
    resolve: protectedProcedure
      .input(
        z.object({
          marketId: z.number(),
          winningOutcomeId: z.number(),
          resolutionNotes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Only admins can resolve markets");
        }

        const { resolveMarket, distributePayouts } = await import('./db');
        
        await resolveMarket({
          marketId: input.marketId,
          winningOutcomeId: input.winningOutcomeId,
          resolvedBy: ctx.user.id,
          resolutionNotes: input.resolutionNotes,
        });

        await distributePayouts(input.marketId, input.winningOutcomeId);

        return { success: true };
      }),
  }),

  // Analytics router
  analytics: router({
    market: publicProcedure
      .input(z.object({ marketId: z.number() }))
      .query(async ({ input, ctx }) => {
        const { getMarketAnalytics } = await import('./db');
        const data = await getMarketAnalytics(input.marketId);
        const isAdmin = ctx.user?.role === 'admin';
        return { ...data, participants: isAdmin ? data.participants : [],
          participantCount: isAdmin || data.participants.length >= 5 ? data.participants.length : null,
          participationRestricted: !isAdmin };
      }),

    platform: publicProcedure
      .query(async () => {
        const { getPlatformAnalytics } = await import('./db');
        return getPlatformAnalytics();
      }),

    countries: publicProcedure
      .query(async () => {
        const { getCountryAnalytics } = await import('./db');
        return getCountryAnalytics();
      }),
  }),

  // Leaderboard router
  leaderboard: router({
    top: publicProcedure
      .input(z.object({ limit: z.number().int().min(1).max(100).optional() }).optional())
      .query(async ({ input }) => {
        const { getLeaderboard } = await import('./db');
        const stats = await getLeaderboard(input?.limit || 10);
        
        // Fetch user details
        const statsWithUsers = await Promise.all(
          stats.map(async (stat) => {
            const { users } = await import('../drizzle/schema');
            const db = await import('./db').then(m => m.getDb());
            if (!db) return { ...stat, user: null };
            
            const { eq } = await import('drizzle-orm');
            const userResult = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.id, stat.userId)).limit(1);
            const user = userResult.length > 0 ? { id: userResult[0].id, name: userResult[0].name } : null;
            
            return { ...stat, user };
          })
        );
        
        return statsWithUsers;
      }),
  }),
});

export type AppRouter = typeof appRouter;
