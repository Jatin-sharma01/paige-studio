import {useEffect,useState} from 'react';
import type {storageAudit} from '../../cli/storageAudit';
import {call} from './api';
type Report={rows:ReturnType<typeof storageAudit>;scannedAt:string};
export const Storage=({onProjects}:{onProjects:()=>void})=>{
  const [report,setReport]=useState<Report|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const load=async()=>{setBusy(true);setError('');try{setReport(await call<Report>('GET','/api/storage'));}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
  useEffect(()=>{void load();},[]);
  return <div className="studio-utility-view">
    <h2>Temporary storage</h2><p>Use this report to see where generated files are taking up space.</p>
    <details open><summary>Clear files or remove a delivered project</summary>
      <p>Open Projects and select Delivered. If the project is open, switch to another project first. Clear files removes the working audio, pictures and renders while keeping scripts and scenes. Remove project clears the whole working folder. Both show the exact paths before confirmation and preserve the published video in final/.</p>
      <p>For a temporary cleanup, preview <code>npm run clean -- PROJECT</code> from Paige Studio. Review the paths before adding <code>--apply</code>. The list can include scratch scripts and fitted images.</p>
      <button onClick={onProjects}>Open Projects</button>
    </details>
    <details><summary>Keep a verified project archive</summary><p>The archive command records a file-by-file plan, verifies a ZIP copy and restores only into a new project name. It keeps scripts, voice, images, scene plans and helpers. Originals stay in place; creating an archive does not free disk space. Delivered projects remain protected. See docs/PROJECT_ARCHIVAL.md for the exact commands and exclusions.</p></details>
    <button disabled={busy} onClick={()=>void load()}>{busy?'Measuring…':'Refresh storage report'}</button>
    {error && <p role="alert">{error}</p>}
    {report && <><p>{(report.rows.reduce((sum,r)=>sum+r.temporaryBytes,0)/1073741824).toFixed(2)} GiB of temporary data · checked {new Date(report.scannedAt).toLocaleString()}</p>
      <div className="studio-table-scroll"><table><thead><tr><th>Project</th><th>Temporary GiB</th><th>Last write</th><th>Review</th><th>Protection</th></tr></thead><tbody>{report.rows.map(r=><tr key={r.project}><td>{r.project}</td><td>{(r.temporaryBytes/1073741824).toFixed(3)}</td><td>{r.lastTemporaryWrite?.slice(0,10) ?? 'None'}</td><td>{r.stale?'Older temporary data':'Retain'}</td><td>{r.protection}{r.errors?` · ${r.errors} read errors`:''}{r.skippedLinks?` · ${r.skippedLinks} links skipped`:''}</td></tr>)}</tbody></table></div>
      <p className="muted">Includes generated output, project scratch and fitted-image copies. Source assets, audio and published finals are excluded. Sizes count hard-linked files, so totals are not guaranteed recoverable disk space. This report deletes nothing.</p></>}
  </div>;
};
