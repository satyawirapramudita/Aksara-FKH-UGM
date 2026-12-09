'use client';
import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
export default function OutboundLink({href,productId,channel,groupId,children,disabled=false,className='btn btn-primary'}:{href:string;productId:string;channel:string;groupId?:string;children:React.ReactNode;disabled?:boolean;className?:string}){
 const [busy,setBusy]=useState(false);
 async function go(){if(disabled||busy)return;setBusy(true);window.open(href,'_blank','noopener,noreferrer');try{await fetch('/api/telemetry/outbound',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId,channel,groupId,locale:location.pathname.startsWith('/en')?'en':'id'}),keepalive:true});}catch{/* Outbound navigation must not depend on analytics availability. */}finally{setBusy(false);}}
 return <button type="button" disabled={disabled||busy} onClick={go} className={className}>{children}<ExternalLink size={15}/></button>
}
