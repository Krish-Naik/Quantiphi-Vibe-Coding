export const normalizeMonthlyCost = (costMinorUnits, billingCycle, status) => {
  if (status === 'PAUSED') return 0;
  if (billingCycle === 'MONTHLY') return costMinorUnits;
  if (billingCycle === 'YEARLY') return Math.round(costMinorUnits / 12);
  return 0;
};

export const calculateDaysRemaining = (nextRenewalDate, currentDate = new Date()) => {
  const renewal = new Date(nextRenewalDate);
  const current = new Date(currentDate);
  
  // Strip time components to compare purely by calendar dates
  renewal.setUTCHours(0, 0, 0, 0);
  current.setUTCHours(0, 0, 0, 0);
  
  const diffTime = renewal.getTime() - current.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

export const isRenewingSoon = (daysRemaining) => {
  return daysRemaining >= 0 && daysRemaining <= 7;
};
