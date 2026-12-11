import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import mysql, {type Connection, type ResultSetHeader} from 'mysql2/promise';
import { randomUUID } from 'node:crypto';
import { appRouter } from './routers';
import type {TrpcContext} from './_core/context';
const enabled=process.env.RUN_PHASE1_INTEGRATION==='1'&&!!process.env.DATABASE_URL;
const suite=enabled?describe:describe.skip;
suite('live additive Phase 1 storage (temporary records cleaned)',()=>{
 let connection:Connection;let userId:number;let caller:ReturnType<typeof appRouter.createCaller>;
 const identifier=`phase1-test-${randomUUID()}`;
 const email=`${identifier}@example.invalid`;
 beforeAll(async()=>{
  connection=await mysql.createConnection(process.env.DATABASE_URL!);
  const [result]=await connection.execute<ResultSetHeader>('INSERT INTO users (openId,name,role) VALUES (?, ?, ?)',[identifier,'Temporary development validation','user']);
  userId=result.insertId;
  caller=appRouter.createCaller({user:{id:userId,openId:identifier,name:'Temporary development validation',email:null,role:'user',loginMethod:null,createdAt:new Date(),updatedAt:new Date(),lastSignedIn:new Date()},req:{protocol:'https',headers:{},ip:'phase1-integration'} as TrpcContext['req'],res:{} as TrpcContext['res']});
 });
 afterAll(async()=>{
  if(connection){
   if(userId){await connection.execute('DELETE FROM predictPointLedger WHERE userId=?',[userId]);await connection.execute('DELETE FROM predictPointPredictions WHERE userId=?',[userId]);await connection.execute('DELETE FROM predictPointWallets WHERE userId=?',[userId]);await connection.execute('DELETE FROM users WHERE id=?',[userId]);}
   await connection.execute('DELETE FROM enterpriseEnquiries WHERE email=?',[email]);await connection.end();
  }
 });
 it('grants exactly 10,000 PP on concurrent first visits and creates one ledger row',async()=>{
  const [a,b]=await Promise.all([caller.points.balance(),caller.points.balance()]);expect(a).toEqual({amount:10000,currency:'PP'});expect(b).toEqual(a);const ledger=await caller.points.history();expect(ledger).toHaveLength(1);expect(ledger[0].type).toBe('welcome_grant');
 });
 it('atomically records practice forecasts and debits only the separate PP wallet',async()=>{
  const results=await Promise.all([caller.points.predict({marketId:'kenya-growth-2027',outcome:'yes',stake:100,probability:60}),caller.points.predict({marketId:'zimbabwe-inflation-2027',outcome:'no',stake:250,probability:40})]);expect(results.every(r=>r.success&&r.demonstration)).toBe(true);expect((await caller.points.balance()).amount).toBe(9650);expect(await caller.points.predictions()).toHaveLength(2);expect(await caller.points.history()).toHaveLength(3);
  const [rows]=await connection.execute('SELECT COUNT(*) AS n FROM balances WHERE userId=?',[userId]);expect((rows as {n:number}[])[0].n).toBe(0);
 });
 it('rejects deposits and invalid practice stakes without changing accounting',async()=>{
  await expect(caller.wallet.deposit({amount:100})).rejects.toMatchObject({code:'FORBIDDEN'});await expect(caller.points.predict({marketId:'kenya-growth-2027',outcome:'yes',stake:1001})).rejects.toMatchObject({code:'BAD_REQUEST'});expect((await caller.points.balance()).amount).toBe(9650);
 });
 it('persists a consented enterprise enquiry before reporting success',async()=>{
  const result=await caller.enterprise.enquire({name:'Temporary validation',email,organisation:'Development test record',interest:'Research dashboards',message:'Development integration validation only. This temporary enquiry is automatically removed after the test.',consent:true,website:''});expect(result).toEqual({success:true});
  const [rows]=await connection.execute('SELECT COUNT(*) AS n FROM enterpriseEnquiries WHERE email=?',[email]);expect((rows as {n:number}[])[0].n).toBe(1);
 });
});
