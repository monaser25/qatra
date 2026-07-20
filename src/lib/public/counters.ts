const COUNTER_VALUE_PATTERN = /^\d{1,7}$/;
const COUNTER_SUFFIX_PATTERN = /^[^\d<>\u0000-\u001f\u007f]{0,18}$/;

export function isCounterValue(rawCounter: string) {
  return COUNTER_VALUE_PATTERN.test(rawCounter.trim());
}

export function isCounterSuffix(rawSuffix: string) {
  return COUNTER_SUFFIX_PATTERN.test(rawSuffix.trim());
}

export function safeCounter(
  rawCounter: string | null | undefined,
  rawSuffix: string | null | undefined,
  fallbackValue: string,
  fallbackSuffix: string,
) {
  const normalizedValue = rawCounter?.trim() ?? "";
  const normalizedSuffix = rawSuffix?.trim() ?? "";

  return {
    value: isCounterValue(normalizedValue) ? normalizedValue : fallbackValue,
    suffix: isCounterSuffix(normalizedSuffix) ? normalizedSuffix : fallbackSuffix,
  };
}
