import assert from 'node:assert/strict';
import {buildMonthHistory} from './admin-month-history.mjs';
const days=[{"date":"2026-12-02","type":"practice","ownerId":"yui"},{"date":"2026-12-04","type":"practice","ownerId":"kaho"},{"date":"2026-12-20","type":"game","eventTitle":"5年生大会","cancelledOwnerId":"an"},{"date":"2026-12-30","type":"rest","eventTitle":"練習なし","cancelledOwnerId":"koharu"},{"date":"2026-12-23","type":"practice","ownerId":"yui","confirmedSubstituteId":"haruka"}];
const ledger=[{"date":"2026-12-02","status":"completed","scheduledOwnerId":"yui","actualOwnerId":"yui"},{"date":"2026-12-20","status":"cancelled","scheduledOwnerId":"an","reason":"game","carryState":"pending"},{"date":"2026-12-30","status":"cancelled","scheduledOwnerId":"koharu","reason":"rest","carryState":"pending"}];
const h=buildMonthHistory(days,ledger,'2026-12','2026-12-16');
assert.equal(h.practice,3);assert.equal(h.game,1);assert.equal(h.rest,1);assert.equal(h.completed,1);assert.equal(h.cancelled,2);assert.equal(h.unrecorded,1);assert.equal(h.rows.find(r=>r.date==='2026-12-23').current,'haruka');assert.equal(h.rows.find(r=>r.date==='2026-12-30').carryState,'pending');
console.log('PASS month history');
