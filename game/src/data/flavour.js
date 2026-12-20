// Radio lines from the strips, shown as small toasts in flight.
export const RADIO = {
  start: ['Tower: wind light, strip is yours.', 'Tower: mail is aboard, mind the gulls.',
          'Tower: kettle on at the far end.'],
  ring: ['Beacon confirms you through.', 'Ring logged. Three to go.', 'Clean through the gate.'],
  half: ['Half the rings. Kettle is on.', 'Halfway home, Postcard.'],
  final: ['Last ring. Strip ahead, lamps lit.', 'Final gate — bring her home.'],
  stall: ['Tower: airspeed, Postcard, airspeed.'],
  land: ['Tower: welcome home.', 'Strip crew: mail received, thank you.'],
};
export function radioLine(kind, n = 0) {
  const list = RADIO[kind] || RADIO.start;
  return list[n % list.length];
}
