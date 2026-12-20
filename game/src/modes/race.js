// Ring Race: same course, clock is king, landing optional but stylish.
export function racePay(route, run) {
  const beat = Math.max(0, route.par - run.time);
  return run.rings === 4 ? Math.round(80 + beat * 3) : run.rings * 15;
}
export function raceGrade(route, run) {
  if (run.rings < 4) return 0;
  return run.time < route.par * 0.8 ? 3 : run.time < route.par ? 2 : 1;
}
