"use client";
import {useEffect,useState} from "react";
import {FileClock} from "@/components/icons";
import {api,dateTime} from "@/lib/api";
import type {AuditLog} from "@/lib/types";
export function AuditLogPage(){
 const [rows,setRows]=useState<AuditLog[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 useEffect(()=>{let active=true;api<AuditLog[]>("/api/audit-logs?limit=100").then(r=>{if(active)setRows(r);}).catch(e=>{if(active)setError(e instanceof Error?e.message:"Couldn't load audit log.");}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
 return <div className="page-stack"><section className="page-heading-block"><div><span className="eyebrow">INTERNAL CONTROLS</span><h1>Audit log</h1><p>Management-only history of account actions and visit changes.</p></div></section><section className="surface-card">{error?<p role="alert" className="alert-error">{error}</p>:null}{loading?<div className="loading-inline">Loading audit history…</div>:rows.length?<div className="audit-list">{rows.map(r=><article className="audit-row" key={r.id}><span className="audit-icon"><FileClock size={17}/></span><div className="audit-row-main"><div className="audit-row-top"><strong>{r.actor_username} · {r.actor_role}</strong><time>{dateTime(r.created_at)}</time></div><p>{r.action.replaceAll("."," · ").replaceAll("_"," ")} · {r.entity_type} #{r.entity_id}</p>{r.change_note?<small>{r.change_note}</small>:null}<details><summary>Snapshot details</summary><pre>{JSON.stringify({before:r.before_data,after:r.after_data},null,2)}</pre></details></div></article>)}</div>:<div className="empty-state"><FileClock size={24}/><strong>No audit events</strong><p>New activity will appear here.</p></div>}</section></div>;
}
