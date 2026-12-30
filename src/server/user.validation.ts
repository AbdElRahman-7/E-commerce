export interface RegistrationInput {
  name: string;
  email: string;
  password: string;
}

type RegistrationResult =
  | { success: true; data: RegistrationInput }
  | { success: false; error: string };

export const normalizeEmail = (value: FormDataEntryValue | null) =>
  (typeof value === "string" ? value : "").trim().toLowerCase();

export function parseRegistrationForm(formData: FormData): RegistrationResult {
  const name = String(formData.get("name") ?? "").trim();
  const email = normalizeEmail(formData.get("email"));
  const password = String(formData.get("password") ?? "");

  if (!name || name.length > 80) {
    return { success: false, error: "Enter a name of up to 80 characters." };
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: "Enter a valid email address." };
  }
  // bcrypt ignores everything after 72 bytes.
  if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
    return { success: false, error: "Use a password of 8 to 72 characters." };
  }

  return { success: true, data: { name, email, password } };
}
