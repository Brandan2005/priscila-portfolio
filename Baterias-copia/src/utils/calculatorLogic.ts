// src/utils/calculatorLogic.ts
import type { InstallationItem } from '../types/calculator';

export const calculateTotalDailyWh = (items: InstallationItem[]): number => {
  let totalWh = 0;
  items.forEach(item => {
    item.timeRanges.forEach(range => {
      let hours = range.end - range.start;
      if (hours < 0) hours += 24; 
      totalWh += item.nominalWatts * item.quantity * hours * (range.dutyCycle / 100);
    });
  });
  return totalWh;
};

export const calculateHourlyLoad = (items: InstallationItem[]): number[] => {
  const load = new Array(24).fill(0);
  items.forEach(item => {
    item.timeRanges.forEach(range => {
      for (let h = 0; h < 24; h++) {
        let active = false;
        if (range.start <= range.end) {
          active = h >= range.start && h < range.end;
        } else {
          active = h >= range.start || h < range.end;
        }
        if (active) {
          load[h] += item.nominalWatts * item.quantity * (range.dutyCycle / 100);
        }
      }
    });
  });
  return load;
};

// NUEVO: Demanda Nominal Bruta (sin porcentaje de uso)
export const calculatePeakDemand = (items: InstallationItem[]): number => {
  let maxDemand = 0;
  for (let h = 0; h < 24; h++) {
    let currentHourDemand = 0;
    items.forEach(item => {
      let isActive = false;
      for (const range of item.timeRanges) {
        if (range.start <= range.end) {
          if (h >= range.start && h < range.end) isActive = true;
        } else {
          if (h >= range.start || h < range.end) isActive = true;
        }
      }
      if (isActive) {
        currentHourDemand += item.nominalWatts * item.quantity;
      }
    });
    if (currentHourDemand > maxDemand) maxDemand = currentHourDemand;
  }
  return maxDemand / 1000; // Devuelve en kW
};

// NUEVO: Pico de Arranque (Demanda base + el mayor pico de un único motor)
export const calculatePeakSurge = (items: InstallationItem[]): number => {
  let maxTotalSurge = 0;
  for (let h = 0; h < 24; h++) {
    let baseDemand = 0;
    let maxSingleDelta = 0;
    items.forEach(item => {
      let isActive = false;
      for (const range of item.timeRanges) {
        if (range.start <= range.end) {
          if (h >= range.start && h < range.end) isActive = true;
        } else {
          if (h >= range.start || h < range.end) isActive = true;
        }
      }
      if (isActive) {
        baseDemand += item.nominalWatts * item.quantity;
        // Diferencia entre el pico del aparato y su valor nominal
        const delta = item.surgeWatts - item.nominalWatts;
        if (delta > maxSingleDelta) {
          maxSingleDelta = delta;
        }
      }
    });
    const currentHourSurge = baseDemand + maxSingleDelta;
    if (currentHourSurge > maxTotalSurge) maxTotalSurge = currentHourSurge;
  }
  return maxTotalSurge / 1000; // Devuelve en kW
};