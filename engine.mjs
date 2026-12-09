export const MASTERY = 85;
export function estimate(topic, history) {
  const samples = history.filter(s => s.topicId === topic.id && s.completed && s.activeMinutes > 0 && s.estimate > 0).slice(-5);
  if (!samples.length) return topic.minutes;
  const mean = samples.reduce((a,s)=>a+s.activeMinutes,0)/samples.length;
  return Math.max(5, Math.round(Math.max(topic.minutes*.5,Math.min(topic.minutes*2,mean))));
}
export function priority(topic, now = Date.now()) {
  const gap = topic.score == null ? 1 : (100-topic.score)/100;
  const days = topic.exam ? Math.ceil((new Date(topic.exam+'T23:59:59').getTime()-now)/86400000) : Infinity;
  const urgency = days < 0 ? 0 : days <= 1 ? 3 : days <= 3 ? 2 : days <= 7 ? 1 : 0;
  return gap * 5 + topic.importance + urgency;
}
export function makePlan(topics, history, budget, buffer=15, block=45, rest=10, now=Date.now()) {
  if (![budget,buffer,block,rest].every(Number.isFinite) || budget<0 || buffer<0 || block<=0 || rest<0) throw Error('Invalid planning settings');
  const available = Math.max(0, Math.floor(budget)-buffer);
  let remaining=available; const items=[], deferred=[];
  const ranked=topics.filter(t=>t.remainingMinutes != null || t.score==null || t.score<MASTERY || t.retestDue && t.retestDue<=now).sort((a,b)=>priority(b,now)-priority(a,now)||String(a.name).localeCompare(b.name));
  for(const topic of ranked) {
    let need=topic.remainingMinutes ?? estimate(topic,history);
    while(need>0) {
      const breakNeeded=items.length?rest:0;
      const duration=Math.min(block,need,remaining-breakNeeded);
      if(duration<5) break;
      if(breakNeeded) {items.push({kind:'break',minutes:breakNeeded}); remaining-=breakNeeded;}
      items.push({kind:'study',topicId:topic.id,name:topic.name,minutes:duration});remaining-=duration;need-=duration;
    }
    if(need>0) deferred.push({name:topic.name,minutes:need});
  }
  return {items,deferred,buffer:Math.min(buffer,Math.floor(budget)),unused:remaining,used:available-remaining};
}
export function sessionMetrics(session, now=Date.now()) {
  const end=session.pausedAt ?? now;
  return {elapsedMinutes:Math.max(0,(now-session.startedAt)/60000),activeMinutes:Math.max(0,(end-session.startedAt-(session.pausedMs||0))/60000)};
}
export function pauseSession(s, now=Date.now()) {return s.pausedAt!=null?s:{...s,pausedAt:now,interruptions:(s.interruptions||0)+1};}
export function resumeSession(s, now=Date.now()) {return s.pausedAt==null?s:{...s,pausedMs:(s.pausedMs||0)+Math.max(0,now-s.pausedAt),pausedAt:null};}
