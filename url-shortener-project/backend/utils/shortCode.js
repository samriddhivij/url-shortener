import { nanoid } from "nanoid";

// nanoid generates a short, URL-safe, random unique ID.
// Length 7 gives ~3.5 trillion possible codes before meaningful
// collision risk (birthday paradox) — way more than enough for this scale.
export const generateShortCode = () => nanoid(7);

//JavaScript's built-in URL constructor throws an error if you give it garbage text, 
// so wrapping it in try/catch is an easy way to validate input without writing your own URL-parsing regex.
export const isValidUrl = (string) => {
  try {
    const url = new URL(string);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};
