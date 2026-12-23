export type AmortizationSystem = 'SAC' | 'Price';

export interface LoanInput {
  readonly price: number;
  readonly downPercent: number;
  readonly years: number;
  readonly annualRate: number;
  readonly system: AmortizationSystem;
}

export interface LoanYear {
  readonly year: number;
  readonly principal: number;
  readonly interest: number;
}

export interface LoanResult {
  readonly down: number;
  readonly financed: number;
  readonly first: number;
  readonly last: number;
  readonly totalInterest: number;
  readonly years: readonly LoanYear[];
}

/** Calcula o financiamento mês a mês e agrupa principal e juros por ano. */
export function simulateLoan(input: LoanInput): LoanResult {
  const down = (input.price * input.downPercent) / 100;
  const financed = input.price - down;
  const months = input.years * 12;
  const rate = Math.pow(1 + input.annualRate / 100, 1 / 12) - 1;
  const fixed =
    rate === 0 ? financed / months : (financed * rate) / (1 - Math.pow(1 + rate, -months));

  const years: LoanYear[] = [];
  let balance = financed;
  let first = 0;
  let last = 0;
  let totalInterest = 0;

  for (let year = 1; year <= input.years; year++) {
    let principal = 0;
    let interest = 0;
    for (let month = 0; month < 12; month++) {
      const monthInterest = balance * rate;
      const monthPrincipal = input.system === 'SAC' ? financed / months : fixed - monthInterest;
      balance -= monthPrincipal;
      principal += monthPrincipal;
      interest += monthInterest;
      last = monthPrincipal + monthInterest;
      first ||= last;
    }
    totalInterest += interest;
    years.push({ year, principal, interest });
  }

  return { down, financed, first, last, totalInterest, years };
}
