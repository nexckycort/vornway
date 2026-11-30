export const isValidUsername = (value: string) =>
  /^[a-z0-9._]{3,24}$/.test(value);
