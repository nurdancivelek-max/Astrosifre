import { describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { endAccountSession } from "@/lib/auth-session";
import { activeVip, canAddPartner, clubBirthSchema, MEMBERSHIP_PLANS, vipDecisionSchema } from "@/lib/club-rules";
import { mergeMessages, olderMessagesSchema } from "@/lib/club-messages";
import type { Tables } from "@/integrations/supabase/types";

describe("club access rules", () => {
 it("uses the agreed membership prices and durations", () => {
  expect(MEMBERSHIP_PLANS.map(p => [p.months,p.price])).toEqual([[1,200],[3,500],[6,850],[12,1200]]);
 });
 it("blocks all paid activations while keeping consulting gifts and declines available", () => {
  for (const plan of MEMBERSHIP_PLANS) expect(vipDecisionSchema.safeParse(plan.id).success).toBe(false);
  expect(vipDecisionSchema.parse("gift")).toBe("gift");
  expect(vipDecisionSchema.parse("decline")).toBe("decline");
 });
 it("expired membership no longer grants VIP", () => {
  const now=new Date("2026-12-07T12:00:00Z");
  expect(activeVip({status:"active",ends_at:now.toISOString()},now)).toBe(false);
  expect(activeVip({status:"active",ends_at:"2026-12-08T12:00:00Z"},now)).toBe(true);
  expect(activeVip({status:"pending",ends_at:"2026-12-08T12:00:00Z"},now)).toBe(false);
 });
 it("only two fixed partner slots are available to VIP members", () => {
  expect(canAddPartner([],1,false)).toBe(false);
  expect(canAddPartner([],3,true)).toBe(false);
  expect(canAddPartner([1],1,true)).toBe(false);
  expect(canAddPartner([1],2,true)).toBe(true);
  expect(canAddPartner([1,2],2,true)).toBe(false);
 });
 it("preserves unknown birth time and rejects impossible birth dates", () => {
  const birth={date:"1990-05-15",time:"",place:{name:"İstanbul",latitude:41,longitude:29,timezone:"Europe/Istanbul"}};
  expect(clubBirthSchema.parse(birth).time).toBe("");
  expect(clubBirthSchema.safeParse({...birth,date:"1990-02-30"}).success).toBe(false);
 });
 it("stops reads and erases private cached data before signout", async () => {
  const qc=new QueryClient(); qc.setQueryData(["club"],{private:"old account"});
  const calls:string[]=[];
  await endAccountSession(qc,async()=>{expect(qc.getQueryData(["club"])).toBeUndefined();calls.push("signout");return {error:null};},()=>{calls.push("leave");});
  expect(calls).toEqual(["signout","leave"]);
 });
 it("does not navigate on failed signout", async () => {
  let left=false;
  await expect(endAccountSession(new QueryClient(),async()=>({error:new Error("failed")}),()=>{left=true;})).rejects.toThrow();
  expect(left).toBe(false);
 });
});

describe("message history",()=>{
 const message=(id:string,created_at:string):Tables<"club_messages">=>({id,created_at,user_id:"owner",sender_id:"owner",sender_kind:"client",body:"message"});
 it("keeps older history ordered without duplicating refreshed messages",()=>{
  const old=message("a","2026-12-01T00:00:00Z"),recent=message("b","2026-12-02T00:00:00Z");
  expect(mergeMessages([recent,old],[recent]).map(m=>m.id)).toEqual(["a","b"]);
 });
 it("rejects invalid cursors before they enter the history filter",()=>{
  expect(olderMessagesSchema.safeParse({userId:"6f2475bb-3111-4e95-a828-61738a40614b",before:{createdAt:"now),user_id.eq.other",id:"invalid"}}).success).toBe(false);
 });
});
