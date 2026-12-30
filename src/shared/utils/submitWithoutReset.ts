import { startTransition, type FormEvent } from "react";

/** React clears a form after its action runs. This keeps the values, so an error does not erase them. */
export const submitWithoutReset =
  (action: (formData: FormData) => void) =>
  (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  };
