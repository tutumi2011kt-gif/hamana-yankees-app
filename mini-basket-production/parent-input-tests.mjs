// Run with: node parent-input-tests.mjs
import {isValidMonth,isValidDayOfMonth,canEditMonth,JANUARY_2027_LOCK_MILLIS,allowedAnswerKind,decideAnswerAction} from './parent-input-core.mjs';
import assert from 'node:assert/strict';
let n=0;
const test=(name,fun)=>{fun();n++;console.log('✅',name)};
const open={publication:'published',inputState:'open',openAt:{toMillis:()=>100},cutoffAt:{toMillis:()=>200}};
test('open window start inclusive',()=>assert.equal(canEditMonth(open,100),true));
test('open window before cutoff',()=>assert.equal(canEditMonth(open,199),true));
test('cutoff time excluded',()=>assert.equal(canEditMonth(open,200),false));
test('before opening prohibited',()=>assert.equal(canEditMonth(open,99),false));
test('closed prohibited',()=>assert.equal(canEditMonth({...open,inputState:'closed'},150),false));
test('draft prohibited',()=>assert.equal(canEditMonth({...open,publication:'draft'},150),false));
test('invalid timestamp prohibited',()=>assert.equal(canEditMonth({...open,cutoffAt:null},150),false));
test('missing metadata prohibited',()=>assert.equal(canEditMonth(null,150),false));
test('owner × allowed',()=>assert.equal(allowedAnswerKind({kind:'x',ownerId:'yui',memberId:'yui',dayType:'practice'}),true));
test('other person × blocked',()=>assert.equal(allowedAnswerKind({kind:'x',ownerId:'yui',memberId:'mia',dayType:'practice'}),false));
test('other person ○ allowed',()=>assert.equal(allowedAnswerKind({kind:'o',ownerId:'yui',memberId:'mia',dayType:'practice'}),true));
test('owner ○ blocked',()=>assert.equal(allowedAnswerKind({kind:'o',ownerId:'yui',memberId:'yui',dayType:'practice'}),false));
test('no practice day blocked',()=>assert.equal(allowedAnswerKind({kind:'o',ownerId:'yui',memberId:'mia',dayType:'game'}),false));
test('unassigned day blocked',()=>assert.equal(allowedAnswerKind({kind:'o',ownerId:null,memberId:'mia',dayType:'practice'}),false));
test('invalid kind blocked',()=>assert.equal(allowedAnswerKind({kind:'admin',ownerId:'yui',memberId:'mia',dayType:'practice'}),false));
test('fresh answer creates',()=>assert.equal(decideAnswerAction(null,'x','anonymous-1'),'set'));
test('same answer toggles delete',()=>assert.equal(decideAnswerAction({kind:'x',updatedBy:'anonymous-1'},'x','anonymous-1'),'delete'));
test('kind replacement from same UID',()=>assert.equal(decideAnswerAction({kind:'o',updatedBy:'anonymous-1'},'x','anonymous-1'),'set'));
test('other device denied',()=>assert.equal(decideAnswerAction({kind:'o',updatedBy:'anonymous-2'},'o','anonymous-1'),'different-device'));
test('no auth denied on existing',()=>assert.equal(decideAnswerAction({kind:'o',updatedBy:'anonymous-2'},'o',null),'blocked'));
test('valid month',()=>assert.equal(isValidMonth('2027-01'),true));
test('invalid month',()=>assert.equal(isValidMonth('2027-13'),false));
test('valid day',()=>assert.equal(isValidDayOfMonth('2027-02','2027-02-28'),true));
test('nonexistent Feb 29',()=>assert.equal(isValidDayOfMonth('2027-02','2027-02-29'),false));
test('different month invalid',()=>assert.equal(isValidDayOfMonth('2027-02','2027-03-01'),false));
console.log('PASS',n);

test('Jan 2027 production hard-lock instant is December 1 midnight JST',()=>assert.equal(JANUARY_2027_LOCK_MILLIS,Date.parse('2026-12-01T00:00:00+09:00')));
test('Jan 2027 still editable just before JST midnight',()=>{
 const delayedMetadata={...open,openAt:0,cutoffAt:Date.parse('2027-02-01T00:00:00+09:00')};
 assert.equal(canEditMonth(delayedMetadata,JANUARY_2027_LOCK_MILLIS-1,'2027-01'),true);
});
test('Jan 2027 hard-lock overrides incorrect future Firestore cutoff',()=>{
 const delayedMetadata={...open,openAt:0,cutoffAt:Date.parse('2027-02-01T00:00:00+09:00')};
 assert.equal(canEditMonth(delayedMetadata,JANUARY_2027_LOCK_MILLIS,'2027-01'),false);
 assert.equal(canEditMonth(delayedMetadata,JANUARY_2027_LOCK_MILLIS+1000,'2027-01'),false);
 assert.equal(canEditMonth(delayedMetadata,JANUARY_2027_LOCK_MILLIS,'2027-02'),true);
});

// Every month follows the same JST cutoff, even if the stored cutoff is accidentally later.
for(let month=1;month<=11;month++){
 const target='2027-'+String(month).padStart(2,'0');
 const boundary=Date.UTC(2027,month-2,1)-9*3600000;
 const meta={publication:'published',inputState:'open',openAt:0,cutoffAt:boundary+40*86400000};
 test(target+' hard lock boundary JST',()=>{
  assert.equal(canEditMonth(meta,boundary-1,target),true);
  assert.equal(canEditMonth(meta,boundary,target),false);
  assert.equal(canEditMonth(meta,boundary+1,target),false);
  assert.equal(canEditMonth({...meta,inputState:'closed'},boundary-1,target),false);
  const next='2027-'+String(month+1).padStart(2,'0');
  assert.equal(canEditMonth(meta,boundary,next),true);
 });
}
console.log('PASS all',n);
