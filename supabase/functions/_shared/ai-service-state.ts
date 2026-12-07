import {createClient} from 'npm:@supabase/supabase-js@2';
import { getPersistableAiBlockFailure, AI_SERVICE_BLOCKED_CODE } from './ai-service-block-policy.ts';
function adminClient(){const url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');if(!url||!key)throw new Error('AI service configuration unavailable');return createClient(url,key);}
export async function assertAiAvailable(model:string){const r=await adminClient().from('ai_service_blocks').select('status,message').eq('model',model).limit(1).maybeSingle();if(r.error)throw new Error('Could not verify AI availability');if(r.data)throw Object.assign(new Error(r.data.message),{status:r.data.status,code:AI_SERVICE_BLOCKED_CODE});}
export async function recordAiBlock(model:string,error:unknown){const failure=getPersistableAiBlockFailure(error);if(failure)await adminClient().from('ai_service_blocks').upsert({model,...failure});}
