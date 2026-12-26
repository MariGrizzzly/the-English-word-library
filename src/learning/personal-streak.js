/* One-off owner-approved personal streak repair, not a completed exercise. */
const libraryPersonalStreak=(()=>{
 const date='2026-12-26',previous='2026-12-25';
 const has=s=>s?.streakProtectedDay===date;
 function actualDays(s,dayFor){
  const days=new Set((s.history||[]).filter(h=>Number.isFinite(h.at)).map(h=>dayFor(h.at)));
  for(const [day,v] of Object.entries(s.lessonDays||{}))if(v.fresh?.length||v.review?.length)days.add(day);
  return days;
 }
 function effectiveDays(s,today,dayFor){
  const days=actualDays(s,dayFor);
  // Never create an active day in advance or bridge across an earlier missed day.
  if(has(s)&&today>date&&days.has(previous))days.add(date);
  return days;
 }
 function canRestore(s,today,dayFor){
  if(today<=date||has(s))return false;
  const days=actualDays(s,dayFor);
  return days.has(previous)&&!days.has(date);
 }
 return Object.freeze({date,has,actualDays,effectiveDays,canRestore});
})();
