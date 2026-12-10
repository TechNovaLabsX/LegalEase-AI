'use strict';
const $=x=>document.getElementById(x);
const books={
studio:"The example deposit is payable by Friday.\nThe booking term starts on 12 May and ends on 14 May.\nEither side may cancel by giving two days' notice.\nThe studio labels its sample floor plan confidential.\nFor a dispute, the fictional parties meet first to compare their notes.",
project:"The sample project deadline is 1 June.\nThe invoice lists a fixed payment of 300 units.\nThe fictional parties may terminate the project by written notice.\nThey agree not to disclose unpublished illustrations.\nIf a dispute arises, the example asks the parties to meet before using mediation."
};
const rules=[
['Payment',/\b(invoice|payment|payable|fee|deposit|price)\b/i,'This text may be about an amount, when it is due, or how it is recorded. Look at the full clause for details.'],
['Dates and deadlines',/\b(deadline|term starts|term ends|expires|effective date|booking term|due date)\b/i,'This text may describe when an arrangement starts, ends, or requires something to happen.'],
['Cancellation',/\b(cancel|cancellation|terminate|termination|written notice)\b/i,'This text may describe how the fictional arrangement can end, including a notice period or method.'],
['Confidential information',/\b(confidential|confidentiality|disclose|nondisclosure)\b/i,'This text may describe information the parties have agreed not to share.'],
['Dispute process',/\b(dispute|mediation|arbitration)\b/i,'This text may describe steps the fictional parties would take if they disagree.']
];
let reviewed=false, rows=[];
const add=(root,tag,text)=>{const n=document.createElement(tag);n.textContent=text;root.append(n);return n;};
function output(){
 const filtered=rows.slice(0,100).filter(x=>$('filter').value==='All'||$('filter').value===x.type);
 $('results').replaceChildren();$('empty').hidden=!reviewed||!!filtered.length;
 for(const x of filtered){const n=add($('results'),'article','');add(n,'h3',x.type);add(n,'blockquote',x.excerpt);add(n,'p',x.hint);}
}
function clear(s){rows=[];reviewed=false;$('summary').textContent=s;$('notice').textContent='';output();}
$('load').onclick=()=>{$('source').value=books[$('sample').value];clear('Fictional sample loaded. Choose Find example clauses.');$('source').focus();};
$('clear').onclick=()=>{$('source').value='';clear('Load a sample to begin.');$('source').focus();};
$('source').oninput=()=>clear('Find example clauses to update the reading notes.');
$('filter').onchange=output;
$('reader').onsubmit=e=>{
 e.preventDefault();
 const raw=$('source').value.trim();if(!raw||raw.length>12000){$('notice').textContent='Enter fictional text, up to 12,000 characters.';return;}
 rows=[];const lines=raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 let matched=0;
 for(const line of lines){
   const hits=rules.filter(x=>x[1].test(line));if(hits.length)matched++;
   for(const [type,,hint] of hits)rows.push({type,hint,excerpt:line.slice(0,800)+(line.length>800?' …':'')});
 }
 reviewed=true;$('summary').textContent=matched+' of '+lines.length+' lines had keyword matches. These are reading prompts, not interpretations.'+(rows.length>100?' Displaying the first 100 matches.':'');
 $('notice').textContent=rows.length?'Reading notes updated.':'No covered keywords found. This does not rule out relevant clauses.';
 output();
};
for(const [name,,hint] of rules){const details=add($('glossary'),'details','');add(details,'summary',name);add(details,'p',hint);}
