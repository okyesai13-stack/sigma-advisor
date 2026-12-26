import Attachments from '@/components/collaboration/Attachments';
import TaskDiscussion from '@/components/collaboration/TaskDiscussion';
import {useEffect,useRef,useState} from 'react';
import {Link,useParams,useNavigate,useLocation} from 'react-router-dom';
import {supabase} from '@/integrations/supabase/client';
import {useAuth} from '@/contexts/AuthContext';
import {useProjectEngine} from '@/contexts/ProjectEngineContext';
import {useNotifications} from '@/contexts/NotificationContext';
import {invitationPath,notificationCategories,readInvitationToken} from '@/lib/collaboration';
import type {Tables} from '@/integrations/supabase/types';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Switch} from '@/components/ui/switch';
import {PageHeader,EmptyState,LoadingState} from '@/components/workspace/WorkspacePrimitives';
import {TaskForm,Choice} from '@/components/workspace/EngineForms';
import ActivityFeed from '@/components/collaboration/ActivityFeed';
import Seo from '@/components/Seo';
export function TaskDetailPage(){const e=useProjectEngine();const {taskId,projectId}=useParams();const task=e.tasks.find(t=>t.id===taskId&&t.project_id===projectId);if(e.loading&&!task)return <LoadingState/>;return <div className="mx-auto max-w-5xl space-y-5 p-5 md:p-8"><Seo title="Task discussion — Planz" description="Task collaboration" path={`/projects/${projectId}/tasks/${taskId}`} noindex/>{task?<><PageHeader title={task.title} description={e.projects.find(p=>p.id===task.project_id)?.name}/><TaskForm key={`${task.id}-${task.version}`} task={task} trigger={<Button>Edit task</Button>}/><Attachments projectId={task.project_id} taskId={task.id}/><ActivityFeed projectId={task.project_id} taskId={task.id}/><TaskDiscussion task={task}/></>:<EmptyState title="Task unavailable in this workspace"/>}</div>;}
export function WorkspaceActivityPage(){const e=useProjectEngine();const [project,setProject]=useState('all');return <div className="mx-auto max-w-6xl space-y-5 p-5 md:p-8"><PageHeader title="Workspace activity"/><Choice label="Activity project" value={project} onChange={setProject} options={[{value:'all',label:'All projects'},...e.projects.map(p=>({value:p.id,label:p.name}))]}/><ActivityFeed projectId={project==='all'?undefined:project}/></div>;}
export function NotificationsPage(){const {user}=useAuth();const n=useNotifications();const [rows,setRows]=useState<Tables<'notifications'>[]>([]);const [page,setPage]=useState(0);const [filter,setFilter]=useState('all');const [error,setError]=useState('');useEffect(()=>{let active=true;if(!user)return;let q=supabase.from('notifications').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).order('id').range(page*25,page*25+24);if(filter==='unread')q=q.is('read_at',null);void q.then(r=>{if(active){setRows(r.data||[]);setError(r.error?.message||'');}});return()=>{active=false;};},[user,page,filter,n.rows]);return <div className="mx-auto max-w-4xl space-y-5 p-5 md:p-8"><Seo title="Notifications — Planz" description="Your private updates" path="/notifications" noindex/><PageHeader title="Notifications" description={`${n.unread} unread`} actions={<Button variant="outline" onClick={()=>void n.mark()}>Mark all read</Button>}/><div className="flex flex-wrap gap-3"><Choice label="Notifications filter" value={filter} onChange={v=>{setFilter(v);setPage(0);}} options={[{value:'all',label:'All notifications'},{value:'unread',label:'Unread'}]}/><Button asChild variant="outline"><Link to="/settings/notifications">Preferences</Link></Button></div>{error&&<p role="alert" className="text-destructive">{error}</p>}{rows.length?<div className="divide-y border-y">{rows.map(r=><div key={r.id} className="flex items-start gap-3 py-4"><div className="min-w-0 flex-1"><Link to={r.link} onClick={()=>void n.mark(r.id)} className={`break-words ${r.read_at?'text-muted-foreground':'font-semibold'}`}>{r.title}</Link><p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">{r.body}</p><p className="mt-2 text-xs text-muted-foreground">{r.category} · {new Date(r.created_at).toLocaleString()}</p></div><Button size="sm" variant="ghost" onClick={()=>void n.mark(r.id,!r.read_at)}>{r.read_at?'Mark unread':'Mark read'}</Button></div>)}</div>:<EmptyState title="No notifications"/>}<div className="flex justify-end gap-2"><Button variant="outline" disabled={!page} onClick={()=>setPage(p=>p-1)}>Previous</Button><Button variant="outline" disabled={rows.length<25} onClick={()=>setPage(p=>p+1)}>Next</Button></div></div>;}
export function NotificationSettings(){const {user}=useAuth();const [app,setApp]=useState<Record<string,boolean>>(Object.fromEntries(notificationCategories.map(c=>[c,true])));const [email,setEmail]=useState<Record<string,boolean>>({assignment:true,mention:true,comment:false,project:false,milestone:false,deadline:true,invitation:true});const [timezone,setTimezone]=useState(Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC');const [task,setTask]=useState(1);const [project,setProject]=useState(3);const [milestone,setMilestone]=useState(1);const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);useEffect(()=>{if(!user)return;let active=true;void supabase.from('notification_preferences').select('*').eq('user_id',user.id).limit(1).maybeSingle().then(r=>{if(!active)return;if(r.error)setMessage(r.error.message);if(r.data){setApp(r.data.in_app as Record<string,boolean>);setEmail(r.data.email as Record<string,boolean>);setTimezone(r.data.timezone);setTask(r.data.task_reminder_days);setProject(r.data.project_reminder_days);setMilestone(r.data.milestone_reminder_days);}});return()=>{active=false;};},[user]);return <div className="mx-auto max-w-3xl space-y-6 p-5 md:p-8"><PageHeader title="Notification preferences"/><div className="overflow-x-auto border-y"><table className="w-full text-sm"><thead><tr className="border-b"><th className="p-3 text-left">Event</th><th className="p-3">In app</th><th className="p-3">Email</th></tr></thead><tbody>{notificationCategories.map(c=><tr key={c} className="border-b"><td className="p-3 capitalize">{c}</td><td className="p-3 text-center"><Switch aria-label={`${c} in-app notifications`} checked={app[c]??true} onCheckedChange={v=>setApp(a=>({...a,[c]:v}))}/></td><td className="p-3 text-center"><Switch aria-label={`${c} email notifications`} checked={email[c]??false} onCheckedChange={v=>setEmail(a=>({...a,[c]:v}))}/></td></tr>)}</tbody></table></div><p className="text-xs text-muted-foreground">Account security messages are separate. Email delivery needs a configured provider and verified sender.</p><label className="block text-sm">Timezone<Input value={timezone} onChange={ev=>setTimezone(ev.target.value)}/></label><div className="grid gap-4 sm:grid-cols-3">{[['Task',task,setTask],['Project',project,setProject],['Milestone',milestone,setMilestone]].map(([label,value,set])=><label key={String(label)} className="text-sm">{String(label)} reminder days<Input type="number" min={0} max={14} value={value as number} onChange={ev=>(set as (v:number)=>void)(Number(ev.target.value))}/></label>)}</div>{message&&<p role="status" className="text-sm">{message}</p>}<Button disabled={busy||!user} onClick={async()=>{if(!user)return;setBusy(true);const r=await supabase.from('notification_preferences').upsert({user_id:user.id,in_app:app,email,timezone,task_reminder_days:task,project_reminder_days:project,milestone_reminder_days:milestone});setMessage(r.error?.message||'Preferences saved');setBusy(false);}}>Save preferences</Button></div>;}
export function InvitationPage(){
 const {user,loading,signOut}=useAuth();
 const navigate=useNavigate();
 const location=useLocation();
 const token=readInvitationToken(location.search,location.hash);
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 const [retry,setRetry]=useState(0);
 const lastAttempt=useRef('');
 const returnTo=`/auth?returnTo=${encodeURIComponent(invitationPath(token))}`;
 useEffect(()=>{
  if(loading||!user||!token)return;
  const key=`${user.id}:${token}:${retry}`;
  if(lastAttempt.current===key)return;
  lastAttempt.current=key;
  let active=true;
  setBusy(true);setMessage('');
  void supabase.rpc('accept_workspace_invitation',{p_token:token}).then(({data,error})=>{
   if(!active)return;
   if(error){
    const detail=error.message||'';
    setMessage(/invitation invalid|expired|used|another email|confirmed/i.test(detail)
     ? 'This invitation could not be matched to the signed-in account. Use the same confirmed email address that received it, or ask the workspace owner to send a fresh invitation.'
     : detail);
    setBusy(false);return;
   }
   if(!data){setMessage('The invitation was accepted, but the workspace could not be opened. Please try again.');setBusy(false);return;}
   navigate(`/dashboard?workspace=${encodeURIComponent(data)}`,{replace:true});
  }).catch((error:unknown)=>{
   if(!active)return;
   setMessage(error instanceof Error?error.message:'Could not verify this invitation. Please try again.');
   setBusy(false);
  });
  return()=>{active=false;};
 },[loading,user?.id,token,retry,navigate]);
 const switchAccount=async()=>{await signOut();navigate(returnTo,{replace:true});};
 return <main className="mx-auto max-w-xl space-y-6 px-5 py-16"><Seo title="Workspace invitation — Planz" description="Accept a private workspace invitation" path="/invite" noindex/><h1 className="text-3xl font-semibold">Planz workspace invitation</h1>
  {!token?<EmptyState title="Invitation link is missing or invalid"/>:loading?<LoadingState/>:!user?<><p className="text-muted-foreground">Sign in or create an account with the email address that received this invitation.</p><Button asChild><Link to={returnTo}>Sign in or create account</Link></Button></>:busy?<p role="status" className="text-muted-foreground">Verifying your invitation and opening the workspace…</p>:message?<div className="space-y-4"><p role="alert" className="text-sm">{message}</p><div className="flex flex-wrap gap-3"><Button variant="outline" onClick={()=>setRetry(value=>value+1)}>Try again</Button><Button onClick={()=>void switchAccount()}>Switch account</Button></div></div>:<p role="status" className="text-muted-foreground">Confirming your invitation…</p>}
 </main>;
}
