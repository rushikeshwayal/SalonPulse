"use client";
import {ClipboardList} from "@/components/icons";
import {dateTime} from "@/lib/api";
import type {Feedback} from "@/lib/types";
import {useApiResource} from "@/hooks/useApiResource";
export function FeedbackInbox(){
 const {data:rows,loading,error}=useApiResource<Feedback[]>("/api/feedback?limit=100",[]);
 return <div className="page-stack"><section className="page-heading-block"><div><span className="eyebrow">CUSTOMER EXPERIENCE</span><h1>Feedback inbox</h1><p>Customer ratings and comments linked to their visit.</p></div></section><section className="surface-card">{error?<p role="alert" className="alert-error">{error}</p>:null}{loading?<div className="loading-inline">Loading feedback…</div>:rows.length?<div className="management-list">{rows.map(r=><article className="management-row" key={r.id}><div className="rating-number">{r.rating}/5</div><div className="management-row-main"><strong>{r.customer_name} · {r.branch_name.replace("The Gentlemen's Club — ","")}</strong><p>{r.comment||"No written comment."}</p><small>{r.barber_name} · {dateTime(r.created_at)} · {r.recovery_task_id?"Recovery task #"+r.recovery_task_id:"No recovery task"}</small></div></article>)}</div>:<div className="empty-state"><ClipboardList size={24}/><strong>No feedback yet</strong><p>Customer reviews will appear here when submitted.</p></div>}</section></div>;
}
