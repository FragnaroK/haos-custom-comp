export const checkCondition = (condition: any): boolean => {
  if (condition === undefined || condition === null) {
    return false;
  }

  const normalized = [condition].flat().filter(Boolean);
  if (normalized.length === 0) {
    return false;
  }

  return checkConditionsMet(normalized, hass);
};