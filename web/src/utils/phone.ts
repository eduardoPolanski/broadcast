const onlyDigits = (value: string): string => value.replace(/\D/g, "");

export const normalizeBrazilPhone = (value: string): string => onlyDigits(value).slice(0, 11);

export const formatBrazilPhone = (value: string): string => {
  const digits = normalizeBrazilPhone(value);

  if (digits.length <= 2) {
    return digits ? `(${digits}` : "";
  }

  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }

  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

export const isValidBrazilPhone = (value: string): boolean => {
  const digits = normalizeBrazilPhone(value);
  return digits.length === 10 || digits.length === 11;
};

