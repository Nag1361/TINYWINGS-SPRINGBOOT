const KG_TO_LB = 2.20462;
const CM_TO_IN = 0.393701;

export function formatWeight(kgValue, preferredUnits = 'METRIC') {
  if (kgValue == null || Number.isNaN(Number(kgValue))) {
    return '—';
  }
  const kg = Number(kgValue);
  if (preferredUnits === 'IMPERIAL') {
    const lb = kg * KG_TO_LB;
    return `${lb.toFixed(2)} lb`;
  }
  return `${kg.toFixed(2)} kg`;
}

export function formatLength(cmValue, preferredUnits = 'METRIC') {
  if (cmValue == null || Number.isNaN(Number(cmValue))) {
    return '—';
  }
  const cm = Number(cmValue);
  if (preferredUnits === 'IMPERIAL') {
    const inches = cm * CM_TO_IN;
    return `${inches.toFixed(1)} in`;
  }
  return `${cm.toFixed(1)} cm`;
}

export function formatWeightDelta(kgDelta, preferredUnits = 'METRIC') {
  if (kgDelta == null || Number.isNaN(Number(kgDelta))) {
    return null;
  }
  const delta = Number(kgDelta);
  const sign = delta > 0 ? '+' : '';
  if (preferredUnits === 'IMPERIAL') {
    return `${sign}${(delta * KG_TO_LB).toFixed(2)} lb`;
  }
  return `${sign}${delta.toFixed(2)} kg`;
}

export function formatLengthDelta(cmDelta, preferredUnits = 'METRIC') {
  if (cmDelta == null || Number.isNaN(Number(cmDelta))) {
    return null;
  }
  const delta = Number(cmDelta);
  const sign = delta > 0 ? '+' : '';
  if (preferredUnits === 'IMPERIAL') {
    return `${sign}${(delta * CM_TO_IN).toFixed(1)} in`;
  }
  return `${sign}${delta.toFixed(1)} cm`;
}
