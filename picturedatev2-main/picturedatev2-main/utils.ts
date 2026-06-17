export const validateEmail = (email: string) => {
  return String(email)
    .toLowerCase()
    .match(
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    );
};

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const parseDate = (s: string) => {
  let b = s.split(/\D/);
  // @ts-ignore
  return new Date(b[0], b[1] - 1, b[2], b[3], b[4], b[5]);
};

export const errorMessages: { [key: string]: string } = {
  user_invalid_credentials: "Email and password do not match",
  user_already_exists: "Email already in use",
  general_argument_invalid: "Password must be at least 8 characters long",
  user_invalid_token: "Please request a new link",
  user_not_found: "Couldn't find account",
};

export function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}
