// Weather fronts: wind, gust, visibility and precipitation per kind.
export const WEATHER = {
  clear:  { label: 'Clear', wind: 1.5, gust: 0.6, vis: 2600, rain: 0, fogAmt: 0.12 },
  breeze: { label: 'Sea breeze', wind: 4, gust: 1.6, vis: 2400, rain: 0, fogAmt: 0.16 },
  gusts:  { label: 'Gusty', wind: 6, gust: 4.5, vis: 2200, rain: 0, fogAmt: 0.2 },
  rain:   { label: 'Rain', wind: 4.5, gust: 2.4, vis: 1500, rain: 0.7, fogAmt: 0.38 },
  fog:    { label: 'Sea fog', wind: 2, gust: 0.8, vis: 750, rain: 0, fogAmt: 0.72 },
  storm:  { label: 'Storm front', wind: 9, gust: 7, vis: 1200, rain: 1, fogAmt: 0.5 },
};
