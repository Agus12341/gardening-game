// Seasons and weather: 4 seasons x 5 days = a 20-day year. Weather is rolled
// per day; rain waters every plot for free, sun dries soil faster. Every 5th
// day is a market day paying +25% at the day-end sale.
import { DAYS_PER_SEASON, SEASONS, TOTAL_DAYS } from './config.js';

export const WEATHERS = ['sunny', 'cloudy', 'rain'];

export function createCalendar(rng) {
  const weather = [];
  for (let d = 0; d < TOTAL_DAYS; d++) {
    const season = SEASONS[Math.floor(d / DAYS_PER_SEASON)];
    // Rain is likelier in Spring, sun likelier in Summer; Winter is cloudy/snow.
    let w;
    const r = rng();
    if (season === 'Spring') w = r < 0.35 ? 'rain' : r < 0.7 ? 'cloudy' : 'sunny';
    else if (season === 'Summer') w = r < 0.55 ? 'sunny' : r < 0.85 ? 'cloudy' : 'rain';
    else if (season === 'Autumn') w = r < 0.3 ? 'rain' : r < 0.65 ? 'cloudy' : 'sunny';
    else w = r < 0.5 ? 'cloudy' : r < 0.3 ? 'rain' : 'sunny';
    weather.push(w);
  }
  return { day: 0, weather, rng };
}

export function seasonOf(day) {
  return SEASONS[Math.min(Math.floor(day / DAYS_PER_SEASON), SEASONS.length - 1)];
}

export function dayInSeason(day) {
  return (day % DAYS_PER_SEASON) + 1;
}

export function weatherOf(cal) {
  return cal.weather[Math.min(cal.day, TOTAL_DAYS - 1)];
}

export function isMarketDay(day) {
  return (day + 1) % 5 === 0; // days 5, 10, 15, 20
}

export function weatherLabel(w) {
  return w === 'rain' ? 'Rain' : w === 'sunny' ? 'Sunny' : 'Cloudy';
}

export function rollWeatherText(w) {
  return w === 'rain' ? 'Rain waters every bed for free.' : w === 'sunny' ? 'Sun dries the soil faster.' : 'A mild cloudy day.';
}
