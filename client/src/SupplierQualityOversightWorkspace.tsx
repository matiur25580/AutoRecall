import { useCallback, useEffect, useState } from "react";

type Metrics = { total:number; open:number; responseSubmitted:number; verified:number; reworkRequired:number; closed:number; overdue:number; dueSoon:number; criticalOpen:number; coverage:"no_data"|"recorded" };
type OverdueCase = { _id:string; caseCode:string; lotCode:string; partNumber:string; partnerCode:string; title:string; severity:string; dueAt:string; status:string; daysOverdue:number };
type Payload = { asOf:string; dueSoonThrough:string; metrics:Metrics; overdueCases:OverdueCase[] };

export default function SupplierQualityOversightWorkspace({token}:{token:string}) {
 const [data,setData]=useState<Payload|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 const load=useCallback(async()=>{const r=await fetch("http://localhost:4100/api/v1/supplier-quality-oversight",{headers:{Authorization:"Bearer "+token}});const body=await r.json();if(!r.ok)throw new Error(body?.error?.message??"Unable to load supplier quality oversight");setData(body as Payload);},[token]);
 useEffect(()=>{load().catch(e=>setError(e instanceof Error?e.message:"Unable to load oversight")).finally(()=>setLoading(false));},[load]);
 if(loading)return <section className="panel"><p className="muted">Loading supplier quality oversight…</p></section>;
 if(error)return <section className="panel"><p className="feedback">{error}</p><button className="small-action" onClick={()=>{setLoading(true);setError("");load().catch(e=>setError(e instanceof Error?e.message:"Unable to load oversight")).finally(()=>setLoading(false));}}>Retry</button></section>;
 if(!data)return null;
 const m=data.metrics;
 return <section className="panel" style={{marginTop:20}}>
  <p className="eyebrow">M12 · SUPPLIER QUALITY OVERSIGHT INTELLIGENCE</p>
  <h2>Prioritize supplier corrective actions by operational risk.</h2>
  <p className="muted">Tenant-scoped case counts and due-date exposure from recorded corrective-action data. Overdue means an open or rework-required case whose recorded due date has passed; it is not a regulatory or product-safety determination.</p>
  <div className="stats">
   <article><span>OPEN CASES</span><strong>{m.open}</strong><small>Awaiting supplier response</small></article>
   <article><span>OVERDUE</span><strong>{m.overdue}</strong><small>Open or rework-required</small></article>
   <article><span>DUE IN 7 DAYS</span><strong>{m.dueSoon}</strong><small>Through {new Date(data.dueSoonThrough).toLocaleDateString()}</small></article>
   <article><span>CRITICAL OPEN</span><strong>{m.criticalOpen}</strong><small>Requires priority review</small></article>
  </div>
  <div className="stats">
   <article><span>RESPONSE SUBMITTED</span><strong>{m.responseSubmitted}</strong><small>Awaiting independent review</small></article>
   <article><span>VERIFIED</span><strong>{m.verified}</strong><small>Supplier response verified</small></article>
   <article><span>REWORK REQUIRED</span><strong>{m.reworkRequired}</strong><small>Returned for further action</small></article>
   <article><span>CLOSED</span><strong>{m.closed}</strong><small>Recorded closed cases</small></article>
  </div>
  <div className="table-wrap"><div className="list-head"><div><h3>Oldest overdue cases</h3><p className="muted">Showing up to 50 cases, oldest due date first.</p></div><span className="secure-label">{m.coverage==="no_data"?"NO CASE DATA":"AS OF "+new Date(data.asOf).toLocaleString()}</span></div>
   <table><thead><tr><th>CASE</th><th>SUPPLIER / LOT</th><th>SEVERITY</th><th>DUE DATE</th><th>OVERDUE</th><th>STATUS</th></tr></thead><tbody>
    {data.overdueCases.map(item=><tr key={item._id}><td><strong>{item.caseCode}</strong><small>{item.title}</small></td><td>{item.partnerCode}<small>{item.lotCode} · {item.partNumber}</small></td><td><span className={"status "+item.severity}>{item.severity}</span></td><td>{new Date(item.dueAt).toLocaleDateString()}</td><td>{item.daysOverdue} days</td><td><span className={"status "+item.status}>{item.status.replaceAll("_"," ")}</span></td></tr>)}
    {!data.overdueCases.length&&<tr><td colSpan={6} className="empty">{m.coverage==="no_data"?"No supplier corrective-action data has been recorded.":"No overdue open corrective actions."}</td></tr>}
   </tbody></table>
  </div>
  <p className="muted">This view does not automatically change case status, contact suppliers, certify containment effectiveness or infer product-safety outcomes.</p>
 </section>;
}
