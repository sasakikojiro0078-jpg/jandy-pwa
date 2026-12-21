// An additive extension of the real v5 records. No second store, schedule,
// public copy of a goal, telemetry, or background push subscription.
import {choose, existing} from './core.js';
import {renderManifestCard, downloadManifestCard} from './manifest-card.js';
const WAIT = 18 * 60 * 60 * 1000;
function state(row) {
  // v5.0 saved a Boolean. Honor it also when an older tab reopened a step.
  if (row.done) return 'completed';
  return row.status === 'escaped' ? 'escaped' : 'pending';
}
const dueAt = row => row.created + WAIT;
const isDue = (row, now=Date.now()) => state(row)==='pending' && now>=dueAt(row);
function getChoices(store) { return store.current.choices.filter(existing); }
function checkPendingBattle(choices, skipped=new Set(), now=Date.now()) {
  return choices.find(row=>!skipped.has(row.id) && isDue(row,now)) || null;
}
function saveChoice(draft) { return {...choose(draft),status:'pending'}; }
function resolve(row, outcome, now=Date.now()) {
  if(!existing(row) || !['pending','completed','escaped'].includes(outcome)) throw Error('INVALID_CHOICE');
  const updated={...row,status:outcome,done:outcome==='completed'};
  if (outcome==='pending') delete updated.resolvedAt;
  else updated.resolvedAt=now;
  return updated;
}
const FreedomCore=Object.freeze({WAIT, state, dueAt, isDue, getChoices, checkPendingBattle, saveChoice, resolve, renderManifestCard, downloadManifestCard});
export {FreedomCore};
