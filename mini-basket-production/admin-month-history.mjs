// Admin-only historical view over saved monthly documents and duty-ledger records.
// Does not create, edit or delete any Firebase data.
export function buildMonthHistory(days,records,month,today){
 const ledger=new Map(records.filter(r=>r.date?.slice(0,7)===month).map(r=>[r.date,r]));
 const byDate=new Map(days.filter(d=>d.date?.slice(0,7)===month).map(d=>[d.date,d]));
 // Include saved ledger records even if the calendar row is unexpectedly absent.
 for(const [date,r] of ledger)if(!byDate.has(date))byDate.set(date,{date,type:r.status==='cancelled'&&['game','rest'].includes(r.reason)?r.reason:'unknown'});
 const rows=[...byDate.values()].sort((a,b)=>a.date.localeCompare(b.date)).map(d=>{
  const r=ledger.get(d.date),completed=r?.status==='completed',cancelled=r?.status==='cancelled'||Boolean(d.cancelledOwnerId&&(d.type==='game'||d.type==='rest'));
  return {date:d.date,type:d.type,title:d.eventTitle||(d.type==='game'?'試合':d.type==='rest'?'練習なし':d.type==='practice'?'練習':'日別予定未確認'),location:d.eventLocation||'',
   current:d.type==='practice'?(d.confirmedSubstituteId||d.ownerId||null):null,
   original:r?.scheduledOwnerId||d.cancelledOwnerId||(d.confirmedSubstituteId?d.ownerId:null)||null,
   actual:completed?r.actualOwnerId:null,completed,cancelled,carryState:r?.carryState||null,past:d.date<today};
 });
 return {rows,practice:rows.filter(r=>r.type==='practice').length,game:rows.filter(r=>r.type==='game').length,rest:rows.filter(r=>r.type==='rest').length,completed:rows.filter(r=>r.completed).length,cancelled:rows.filter(r=>r.cancelled).length,unrecorded:rows.filter(r=>r.type==='practice'&&r.past&&!r.completed&&!r.cancelled).length};
}
