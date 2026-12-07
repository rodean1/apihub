export type Email = { to: string; subject: string; text: string };

/** Sends email. The app only ever uses `send`, so a real provider can replace the console one later. */
export type Mailer = { send(email: Email): Promise<void> };

/**
 * Stands in for an email provider: prints each email to the terminal instead of sending it. Copy
 * the invite link from the backend's output.
 */
export function createConsoleMailer(
  print: (text: string) => void = console.log,
): Mailer {
  return {
    async send({ to, subject, text }) {
      const rule = "─".repeat(64);
      print(
        [
          "",
          rule,
          `📧 Email`,
          `To:      ${to}`,
          `Subject: ${subject}`,
          "",
          text,
          rule,
          "",
        ].join("\n"),
      );
    },
  };
}
