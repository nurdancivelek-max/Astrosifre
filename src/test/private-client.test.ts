import { describe, expect, it, vi } from 'vitest';
import { clientAccess, invitationCodeSchema, partnerInputSchema, privacyRequestSchema } from '@/lib/private-client-rules';
import { isPrivateToolPath } from '@/lib/private-paths';
vi.mock('@tanstack/react-start',()=>({createServerFn:()=>({middleware(){return this;},inputValidator(){return this;},handler(fn:unknown){return fn;}})}));
vi.mock('@/integrations/supabase/auth-middleware',()=>({requireSupabaseAuth:{}}));
import { registerWithPersonalInvitation, getPrivateAdministration, claimClientInvitation, issueClientInvitation, reviewPrivacyRequest } from '@/lib/private-client.functions';
import { saveClubProfile, savePartner, decideVip, requestVip } from '@/lib/club.functions';
import { requestFreeReport } from '@/lib/reports.functions';
import { getSoulmateMatches } from '@/lib/soulmate.functions';
import { getMyReferral, claimReferral } from '@/lib/referral.functions';
const userId='88132549-a704-4b09-88d5-042f74090963';
type Handler=(options:{data?:unknown;context:{supabase:unknown;userId:string}})=>Promise<unknown>;
const call=(fn:unknown,db:unknown,data?:unknown)=>(fn as Handler)({data,context:{supabase:db,userId}});
const denied=()=>({rpc:vi.fn().mockResolvedValue({data:false,error:null}),from:vi.fn()});
const birth={name:'Unnecessary partner name',date:'1990-05-15',time:'',place:{name:'İstanbul',latitude:41,longitude:29,timezone:'Europe/Istanbul'}};
describe('private client boundaries',()=>{
 it('retires legacy invitation signup without creating an account',async()=>{const db=denied();await expect(call(registerWithPersonalInvitation,db,{email:'friend@example.test',password:'test-password',code:'a'.repeat(64)})).rejects.toThrow('Davet kodları kaldırıldı');expect(db.from).not.toHaveBeenCalled();});
 it('rejects preregistration before any database operation',async()=>{const db=denied();await expect(call(requestVip,db,{plan:'annual'})).rejects.toThrow('ön kayıt kapalıdır');expect(db.rpc).not.toHaveBeenCalled();});
 it('excludes every tool and account path from indexing without hiding public legal pages',()=>{
  for(const path of ['/auth','/portal','/portal/sinastri','/astrolog/horary','/astrolog/kompozit','/dogum-haritasi','/yukselen','/bizden-ne-olur','/ruh-esim','/raporlar','/haritalarim','/horary']) expect(isPrivateToolPath(path)).toBe(true);
  for(const path of ['/','/kvkk','/gizlilik','/kullanim-kosullari','/partner-bilgilendirme']) expect(isPrivateToolPath(path)).toBe(false);
 });
 it('keeps administrator, approved client and pending invite distinct',()=>{
  expect(clientAccess(true,false)).toBe('admin');expect(clientAccess(false,true)).toBe('client');expect(clientAccess(false,false)).toBe('invited');
 });
 it('does not accept old shared referral codes as personal invitations',()=>{
  expect(invitationCodeSchema.safeParse('abcdefgh').success).toBe(false);expect(invitationCodeSchema.safeParse('a'.repeat(64)).success).toBe(true);
 });
 it('rejects an expired, revoked, used or email-mismatched invitation when the authoritative service refuses it',async()=>{
  const db={rpc:vi.fn().mockResolvedValue({error:new Error('Valid personal invitation required')})};
  await expect(call(claimClientInvitation,db,{code:'a'.repeat(64)})).rejects.toThrow();
  expect(db.rpc).toHaveBeenCalledWith('claim_client_invitation',{_code:'a'.repeat(64)});
 });
 it('lets only administrators read invitation and privacy administration',async()=>{
  const db=denied();await expect(call(getPrivateAdministration,db)).rejects.toThrow();expect(db.from).not.toHaveBeenCalled();
 });
 it('propagates rejected invitation issue attempts without granting access',async()=>{
  const db={rpc:vi.fn().mockResolvedValue({error:new Error('Administrator required')})};await expect(call(issueClientInvitation,db,{email:'friend@example.test'})).rejects.toThrow();
 });
 it('blocks pending accounts from saving their own birth chart',async()=>{
  const db=denied();await expect(call(saveClubProfile,db,birth)).rejects.toThrow();expect(db.from).not.toHaveBeenCalled();
 });
 it('blocks pending accounts from storing partner information',async()=>{
  const db=denied();await expect(call(savePartner,db,{slot:1,birth,noticeRead:true,authorized:true})).rejects.toThrow();expect(db.from).not.toHaveBeenCalled();
 });
 it('requires separate notice-read and authority declarations for partner data',()=>{
  expect(partnerInputSchema.safeParse({slot:1,birth,noticeRead:false,authorized:true}).success).toBe(false);
  expect(partnerInputSchema.safeParse({slot:1,birth,noticeRead:true,authorized:false}).success).toBe(false);
  expect(partnerInputSchema.safeParse({slot:1,birth}).success).toBe(false);
 });
 it('removes the partner name before transmission to storage',()=>{
  const parsed=partnerInputSchema.parse({slot:1,birth,noticeRead:true,authorized:true});expect(parsed.birth).not.toHaveProperty('name');expect(parsed.birth.time).toBe('');
 });
 it('does not allow clients to query old email report queues',async()=>{
  const db=denied();await expect(call(requestFreeReport,db,{})).rejects.toThrow();expect(db.from).not.toHaveBeenCalled();
 });
 it('does not reveal other users through the old matchmaking endpoint',async()=>{
  const db=denied();await expect(call(getSoulmateMatches,db)).rejects.toThrow();expect(db.from).not.toHaveBeenCalled();
 });
 it('disables reusable shared codes and automatic referral access',async()=>{
  const db=denied();expect(await call(getMyReferral,db)).toEqual({code:null,count:0,earlyAccess:false});expect(await call(claimReferral,db,{code:'abcdefgh'})).toEqual({ok:false});expect(db.rpc).not.toHaveBeenCalled();
 });
 it('preserves separate account, data and partner deletion requests without arbitrary other-user ids',()=>{
  for(const kind of ['account_delete','data_delete','partner_delete']) expect(privacyRequestSchema.parse({kind,userId:'other'})).not.toHaveProperty('userId');
  expect(privacyRequestSchema.safeParse({kind:'activate_paid'}).success).toBe(false);
 });
 it('refuses privacy-review changes rejected by the administrator check',async()=>{
  const db={rpc:vi.fn().mockResolvedValue({error:new Error('Administrator required')})};await expect(call(reviewPrivacyRequest,db,{id:userId,status:'reviewing',response:''})).rejects.toThrow();
 });
 it('prevents an administrator from giving themselves a client gift',async()=>{
  const db={rpc:vi.fn().mockResolvedValue({data:true,error:null}),from:vi.fn()};
  await expect(call(decideVip,db,{userId,plan:'gift'})).rejects.toThrow('Yönetici erişimi danışan üyeliğinden ayrıdır.');
  expect(db.rpc).toHaveBeenCalledExactlyOnceWith('has_role',{_user_id:userId,_role:'admin'});
  expect(db.from).not.toHaveBeenCalled();
 });
});
