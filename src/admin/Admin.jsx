import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { LayoutDashboard, LogOut, Plus, Pencil, Trash2, ExternalLink, Save, Upload, ShieldCheck } from 'lucide-react';
import { adminClient, configured } from '@/lib/supabase';
import { loadPortfolio, saveRecord, deleteRecord, uploadMedia, safeUrl } from '@/data/portfolio';
import { sections, blankRecord } from './fields';

const panel = 'rounded-2xl border border-slate-800 bg-slate-900/80 p-5';
const input = 'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500';
const primary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-teal-400 px-4 py-2.5 font-semibold text-slate-950 hover:bg-teal-300 disabled:opacity-50';
const secondary = 'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-slate-200 hover:bg-slate-800 disabled:opacity-50';
const errorText = err => err?.message || String(err);

function Login() {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  async function signIn(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const {error} = await adminClient.auth.signInWithPassword({email,password});
      if (error) throw error;
    } catch(err) {setError(errorText(err));}
    finally {setBusy(false);}
  }
  return <main className="min-h-screen grid place-items-center bg-[#04081A] text-white px-5">
    <form onSubmit={signIn} className={panel+' w-full max-w-md space-y-5'}>
      <ShieldCheck className="text-teal-400 w-9 h-9" />
      <div><h1 className="text-3xl font-bold">Portfolio admin</h1><p className="text-slate-400 mt-2">Sign in with your authorized Supabase account.</p></div>
      <label className="block space-y-1.5"><span>Email</span><input className={input} type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
      <label className="block space-y-1.5"><span>Password</span><input className={input} type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      <button disabled={busy} className={primary+' w-full'}>{busy?'Signing in…':'Sign in'}</button>
      <Link className="text-teal-300 text-sm" to="/">Back to portfolio</Link>
    </form>
  </main>;
}

export default function Admin() {
  const [session,setSession] = useState(undefined);
  const [access,setAccess] = useState(null);
  const [authError,setAuthError] = useState('');
  useEffect(()=>{
    if(!configured) return;
    let active = true;
    let observed = false;
    const {data:{subscription}}=adminClient.auth.onAuthStateChange((_event,next)=>{
      observed=true;
      if(active) setSession(next);
    });
    adminClient.auth.getSession().then(({data,error})=>{
      if(active&&!observed){setSession(data.session);if(error)setAuthError(error.message);}
    });
    return ()=>{active=false;subscription.unsubscribe();};
  },[]);
  const userId = session?.user.id;
  useEffect(()=>{
    let active = true;
    setAccess(null);
    if(!userId) return;
    adminClient.rpc('is_portfolio_admin').then(({data,error})=>{
      if(active){setAccess({userId,allowed:!error && data===true});setAuthError(error?.message || '');}
    }).catch(err=>{if(active){setAccess({userId,allowed:false});setAuthError(errorText(err));}});
    return ()=>{active=false;};
  },[userId]);
  async function signOut() {
    const {error} = await adminClient.auth.signOut();
    if(error) setAuthError(error.message);
  }
  if(!configured) return <Gate title="Supabase is not configured" text="Set the two VITE_SUPABASE environment variables and restart Vite. See SETUP.md." />;
  if(session===undefined) return <Gate title="Checking session…" />;
  if(!session) return <Login />;
  if(access?.userId!==userId) return <Gate title="Verifying administrator access…" />;
  if(!access.allowed) return <Gate title="Access denied" text={authError || 'This account has not been added to the portfolio administrator allowlist.'}><button className={secondary} onClick={signOut}>Sign out</button></Gate>;
  return <Dashboard key={userId} email={session.user.email} signOut={signOut} authError={authError}/>;
}

function Gate({title,text,children}) {
  return <main className="min-h-screen grid place-items-center bg-[#04081A] p-5 text-white"><div className={panel+' max-w-md space-y-4'}>
    <h1 className="text-xl font-semibold">{title}</h1>{text&&<p className="text-slate-400">{text}</p>}{children}<Link className="block text-teal-300" to="/">Back to portfolio</Link>
  </div></main>;
}

function Dashboard({email,signOut,authError}) {
  const [data,setData] = useState(null);
  const [section,setSection] = useState('overview');
  const [editor,setEditor] = useState(null);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [busy,setBusy] = useState(false);
  const [uploading,setUploading] = useState(false);
  const [refresh,setRefresh] = useState(0);
  useEffect(()=>{
    let active=true;
    loadPortfolio(true).then(result=>{if(active)setData(result);}).catch(err=>{if(active)setError(errorText(err));});
    return ()=>{active=false;};
  },[refresh]);
  function navigate(name) {
    if(editor && !window.confirm('Discard unsaved changes?')) return;
    setSection(name);setEditor(null);setError('');setNotice('');
  }
  async function submit(event) {
    event.preventDefault();setBusy(true);setError('');setNotice('');
    try {
      const record={...editor};
      for(const field of sections[section].fields){
        let value=record[field.key];
        if(field.type==='lines') value=(Array.isArray(value)?value:String(value||'').split('\n')).map(x=>x.trim()).filter(Boolean);
        else if(typeof value==='string') value=value.trim();
        if(field.required && (!value || (Array.isArray(value)&&!value.length))) throw new Error(field.label+' is required.');
        if(['url','image','resume'].includes(field.type) && value && !safeUrl(value,field.type!=='url')) throw new Error(field.label+' must be an HTTP(S) URL or supported local path.');
        if(field.type==='number' && !Number.isInteger(value)) throw new Error('Sort order must be a whole number.');
        if(field.key==='icon_color' && value && !/^#[0-9a-f]{6}$/i.test(value)) throw new Error('Icon color must be #RRGGBB.');
        record[field.key]=value;
      }
      if(section==='profiles'&& !data.profiles.length) {
        const {error}=await adminClient.from('profiles').insert(record).select().single();
        if(error)throw error;
      } else await saveRecord(section,record);
      setEditor(null);setNotice('Saved successfully.');setRefresh(n=>n+1);
    } catch(err){setError(errorText(err));}
    finally{setBusy(false);}
  }
  async function remove(row) {
    if(!window.confirm('Permanently delete this record?'))return;
    setBusy(true);setError('');setNotice('');
    try{await deleteRecord(section,row.id);setNotice('Deleted.');setRefresh(n=>n+1);}
    catch(err){setError(errorText(err));}finally{setBusy(false);}
  }
  async function upload(field,file) {
    if(!file)return;
    setUploading(true);setError('');
    try{const url=await uploadMedia(file,field.type==='resume'?'resume':'images');setEditor(prev=>({...prev,[field.key]:url}));setNotice('File uploaded. Save the record to update its URL.');}
    catch(err){setError(errorText(err));}finally{setUploading(false);}
  }
  const selected=sections[section];
  return <main className="min-h-screen bg-[#04081A] text-white">
    <div className="max-w-[1500px] mx-auto lg:grid lg:grid-cols-[250px_1fr] min-h-screen">
      <aside className="border-b lg:border-b-0 lg:border-r border-slate-800 p-5 lg:sticky lg:top-0 lg:h-screen lg:overflow-auto">
        <div className="flex items-center gap-3 mb-5"><LayoutDashboard className="text-teal-400"/><div><h1 className="font-bold text-lg">Portfolio CMS</h1><p className="text-xs text-slate-400 break-all">{email}</p></div></div>
        <nav className="flex flex-wrap lg:flex-col gap-1" aria-label="Admin sections">
          {[['overview','Dashboard'],...Object.entries(sections).map(([key,val])=>[key,val.label])].map(([key,label])=><button disabled={busy||uploading} key={key} onClick={()=>navigate(key)} className={'text-left rounded-lg px-3 py-2.5 text-sm '+(section===key?'bg-teal-400/15 text-teal-300 font-semibold':'text-slate-400 hover:bg-slate-800')}>{label}</button>)}
        </nav>
        <div className="flex flex-wrap lg:flex-col gap-2 mt-6">
          <Link className={secondary} to="/" target="_blank"><ExternalLink size={16}/> Public portfolio</Link>
          <button onClick={signOut} className={secondary}><LogOut size={16}/> Sign out</button>
        </div>
      </aside>
      <section className="p-5 md:p-9 space-y-6 min-w-0">
        <header><p className="text-teal-400 text-sm font-medium">Content management</p><h2 className="text-3xl font-bold mt-1">{selected?.label||'Dashboard'}</h2><p className="text-slate-400 mt-2">{selected?'Edit content, order records and choose what is published.':'Manage career updates without changing or redeploying your React website.'}</p></header>
        {(error||authError)&&<p role="alert" className="rounded-lg border border-rose-800 bg-rose-950/50 p-3 text-rose-200">{error||authError} <button className="underline ml-2" onClick={()=>{setError('');setRefresh(n=>n+1);}}>Reload data</button></p>}
        {notice&&<p role="status" className="rounded-lg bg-teal-950 p-3 text-teal-200">{notice}</p>}
        {!data&&!error&&<p role="status">Loading content…</p>}
        {data&&section==='overview'&&<div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Object.entries(sections).map(([key,item])=><button key={key} onClick={()=>navigate(key)} className={panel+' text-left hover:border-teal-500'}><p className="text-slate-400">{item.label}</p><p className="text-3xl font-bold mt-2">{data[key].length}</p><p className="text-sm text-teal-400 mt-2">{key==='profiles'?'Manage profile':data[key].filter(x=>x.is_published).length+' published'}</p></button>)}
        </div>}
        {data&&selected&&!editor&&<>
          <div className="flex justify-between items-center gap-3"><p className="text-slate-400">{data[section].length} records</p>{(section!=='profiles'||!data.profiles.length)&&<button className={primary} onClick={()=>{setEditor(blankRecord(section,data));setNotice('');}}><Plus size={18}/> Add record</button>}</div>
          <div className="space-y-3">{data[section].map(row=><article key={row.id} className={panel+' flex flex-wrap items-center justify-between gap-3'}>
            <div className="min-w-0"><h3 className="font-semibold break-words">{row[selected.title]}</h3><p className="text-sm text-slate-400">{section==='profiles'?'Public profile':(row.is_published?'Published':'Draft')+' · Order '+row.sort_order}</p></div>
            <div className="flex gap-2"><button disabled={busy} className={secondary} onClick={()=>{setEditor({...row});setNotice('');setError('');}}><Pencil size={16}/> Edit</button>{section!=='profiles'&&<button disabled={busy} className={secondary+' text-rose-300'} onClick={()=>remove(row)}><Trash2 size={16}/> Delete</button>}</div>
          </article>)}</div>
          {!data[section].length&&<p className="text-slate-400">No records yet.</p>}
        </>}
        {data&&editor&&selected&&<form onSubmit={submit} className={panel+' space-y-5'}>
          <h3 className="text-xl font-semibold">{editor.id?'Edit record':'New record'}</h3>
          {selected.fields.map(field=><Field key={field.key} field={field} value={editor[field.key]} disabled={busy||uploading} categories={data.skill_categories} onChange={value=>setEditor(prev=>({...prev,[field.key]:value}))} onUpload={file=>upload(field,file)}/>)}
          {uploading&&<p role="status">Uploading…</p>}
          <div className="flex flex-wrap gap-3"><button className={primary} disabled={busy||uploading}><Save size={18}/>{busy?'Saving…':'Save changes'}</button><button type="button" className={secondary} disabled={busy||uploading} onClick={()=>{setEditor(null);setNotice('');setError('');}}>Cancel</button></div>
        </form>}
      </section>
    </div>
  </main>;
}

function Field({field,value,disabled,categories,onChange,onUpload}) {
  const {type,label,key,required,options}=field;
  const common={id:'field-'+key,disabled,required,className:input};
  if(type==='checkbox')return <label className="flex items-center gap-3"><input type="checkbox" disabled={disabled} checked={Boolean(value)} onChange={e=>onChange(e.target.checked)} /> {label}</label>;
  return <div className="space-y-2">
    <label htmlFor={common.id} className="text-sm font-medium text-slate-200">{label}{required?' *':''}</label>
    {type==='textarea'||type==='lines'?<textarea {...common} rows={type==='lines'?5:4} value={Array.isArray(value)?value.join('\n'):value||''} onChange={e=>onChange(e.target.value)}/>:
      type==='select'||type==='category'?<select {...common} value={value||''} onChange={e=>onChange(e.target.value)}>{type==='category'?<><option value="">Select category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</>:options.map(o=><option key={o}>{o}</option>)}</select>:
      <input {...common} type={['number','email','color'].includes(type)?type:'text'} value={type==='color'&&/^#[a-f0-9]{3}$/i.test(value)?'#'+value.slice(1).split('').map(x=>x+x).join(''):value??''} onChange={e=>onChange(type==='number'?(e.target.value===''?'':Number(e.target.value)):e.target.value)}/>}
    {['image','resume'].includes(type)&&<><label className={secondary+' cursor-pointer'}><Upload size={16}/> Upload {type==='resume'?'PDF':'image'}<input aria-label={label+' upload'} className="sr-only" type="file" disabled={disabled} accept={type==='resume'?'application/pdf':'image/jpeg,image/png,image/webp,image/gif'} onChange={e=>{onUpload(e.target.files?.[0]);e.target.value='';}}/></label><p className="text-xs text-slate-400">Public file, max 10 MB. Upload, then save changes to publish the URL.</p>{type==='image'&&safeUrl(value,true)&&<img className="max-h-40 object-contain rounded-lg border border-slate-700" src={safeUrl(value,true)} alt="Preview"/>}</>}
  </div>;
}

Gate.propTypes={title:PropTypes.string.isRequired,text:PropTypes.string,children:PropTypes.node};
Dashboard.propTypes={email:PropTypes.string,signOut:PropTypes.func.isRequired,authError:PropTypes.string};
Field.propTypes={field:PropTypes.shape({type:PropTypes.string.isRequired,label:PropTypes.string.isRequired,key:PropTypes.string.isRequired,required:PropTypes.bool,options:PropTypes.arrayOf(PropTypes.string)}).isRequired,value:PropTypes.oneOfType([PropTypes.string,PropTypes.number,PropTypes.bool,PropTypes.arrayOf(PropTypes.string)]),disabled:PropTypes.bool,categories:PropTypes.arrayOf(PropTypes.shape({id:PropTypes.string,title:PropTypes.string})),onChange:PropTypes.func.isRequired,onUpload:PropTypes.func.isRequired};
