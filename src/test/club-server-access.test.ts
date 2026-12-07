import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireClubAccess } from "@/lib/club-access.server";

vi.mock("@tanstack/react-start",()=>({createServerFn:()=>({middleware(){return this;},inputValidator(){return this;},handler(fn:unknown){return fn;}})}));
vi.mock("@/integrations/supabase/auth-middleware",()=>({requireSupabaseAuth:{}}));
import { getDailyClubReport, getClubSynastry, getHoraryReading } from "@/lib/club-reports.functions";
import { getAstrolog, getOlderClubMessages } from "@/lib/club.functions";
const userId="88132549-a704-4b09-88d5-042f74090963";
type Handler=(options:{data?:unknown;context:{supabase:unknown;userId:string}})=>Promise<unknown>;
const call=(fn:unknown,db:unknown,data?:unknown)=>(fn as Handler)({data,context:{supabase:db,userId}});
function fake(data:boolean|null,error:unknown=null){return {rpc:vi.fn().mockResolvedValue({data,error}),from:vi.fn()};}

describe("authoritative report access",()=>{
 it("does not load birth data or return a daily report without VIP",async()=>{
  const db=fake(false); expect(await call(getDailyClubReport,db)).toBeNull();expect(db.from).not.toHaveBeenCalled();
 });
 it("blocks compatibility generation for nonVIP accounts",async()=>{
  const db=fake(false);await expect(call(getClubSynastry,db,{slot:1})).rejects.toThrow();expect(db.from).not.toHaveBeenCalled();
 });
 it("blocks staff-only Horary before calculating for a nonadmin",async()=>{
  const db=fake(false);await expect(call(getHoraryReading,db,{question:"test",house:7,latitude:41,longitude:29})).rejects.toThrow();
  expect(db.rpc).toHaveBeenCalledWith("has_role",{_user_id:userId,_role:"admin"});
 });
 it("denies access if entitlement lookup fails rather than treating it as approved",async()=>{
  await expect(requireClubAccess(fake(null,new Error("failed")) as unknown as SupabaseClient<Database>,userId,"vip")).rejects.toThrow();
 });
 it("accepts verified admin entitlement",async()=>{
  await expect(requireClubAccess(fake(true) as unknown as SupabaseClient<Database>,userId,"admin")).resolves.toBeUndefined();
 });
 it("blocks old-message requests for another user's conversation",async()=>{
  const db=fake(false);await expect(call(getOlderClubMessages,db,{userId:"6f2475bb-3111-4e95-a828-61738a40614b",before:{createdAt:"2026-12-01T00:00:00Z",id:userId}})).rejects.toThrow();expect(db.from).not.toHaveBeenCalled();
 });
});


describe("inbox previews",()=>{
 it("fetches each client's latest message independently",async()=>{
  const clients=[{id:"a"},{id:"b"}];
  const latest={a:{id:"latest-a",user_id:"a",created_at:"2026-12-07T12:00:00Z"},b:{id:"latest-b",user_id:"b",created_at:"2026-12-01T12:00:00Z"}};
  const limits:number[]=[];
  const db={rpc:vi.fn().mockResolvedValue({data:true}),from:(table:string)=>{
   let owner="";
   const builder={select(){return this;},order(){return this;},range(){return Promise.resolve({data:clients,error:null});},in(){return Promise.resolve({data:[],error:null});},eq(_key:string,value:string){owner=value;return this;},limit(n:number){limits.push(n);return Promise.resolve({data:[latest[owner as keyof typeof latest]],error:null});}};
   return builder;
  }};
  const result=await call(getAstrolog,db,{page:0,search:""}) as {messages:{id:string}[]};
  expect(result.messages.map(m=>m.id)).toEqual(["latest-a","latest-b"]);
  expect(limits).toEqual([1,1]);
 });
});
