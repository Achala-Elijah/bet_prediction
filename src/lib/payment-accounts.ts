export type PaymentAccount = {
  network: string;
  number: string;
  name: string;
};

/**
 * Settings store one account per line as `Network | Number | ACCOUNT NAME`.
 * Names are normalised to uppercase because that is how they are shown to payers.
 */
export function parseAccounts(raw: string): PaymentAccount[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [network, number, ...nameParts] = line.split("|").map((part) => part.trim());
      return {
        network: network ?? "",
        number: number ?? "",
        name: nameParts.join(" | ").toUpperCase(),
      };
    })
    .filter((account) => account.network && account.number && account.name);
}
