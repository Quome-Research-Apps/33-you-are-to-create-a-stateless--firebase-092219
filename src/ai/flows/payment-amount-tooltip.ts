'use server';

/**
 * @fileOverview A flow to determine whether to remind the user about additional mortgage costs.
 *
 * - getPaymentTooltip - A function that determines if a tooltip should be displayed.
 * - PaymentTooltipInput - The input type for the getPaymentTooltip function.
 * - PaymentTooltipOutput - The return type for the getPaymentTooltip function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PaymentTooltipInputSchema = z.object({
  loanAmount: z.number().describe('The amount of the loan.'),
  interestRate: z.number().describe('The annual interest rate.'),
  loanTerm: z.number().describe('The loan term in years.'),
  monthlyPayment: z
    .number()
    .describe('The calculated monthly mortgage payment amount.'),
});
export type PaymentTooltipInput = z.infer<typeof PaymentTooltipInputSchema>;

const PaymentTooltipOutputSchema = z.object({
  displayTooltip: z
    .boolean()
    .describe(
      'Whether or not to display a tooltip reminding the user about additional costs.'
    ),
});
export type PaymentTooltipOutput = z.infer<typeof PaymentTooltipOutputSchema>;

export async function getPaymentTooltip(
  input: PaymentTooltipInput
): Promise<PaymentTooltipOutput> {
  return paymentTooltipFlow(input);
}

const prompt = ai.definePrompt({
  name: 'paymentTooltipPrompt',
  input: {schema: PaymentTooltipInputSchema},
  output: {schema: PaymentTooltipOutputSchema},
  prompt: `Given the loan amount, interest rate, loan term, and calculated monthly payment, determine whether to display a tooltip reminding the user that additional costs such as property taxes and homeowner's insurance are not included in the calculated monthly payment.\n\nLoan Amount: {{{loanAmount}}}\nInterest Rate: {{{interestRate}}}\nLoan Term: {{{loanTerm}}}\nMonthly Payment: {{{monthlyPayment}}}\n\nShould a tooltip be displayed to remind the user about additional costs? Respond with true or false. The response should be based on if the loan amount is large, or the interest rate is high, or the loan term is long. If the monthly payment is high, respond with true. If unsure, respond with true. Give a short reason why the tooltip is being displayed or not being displayed.\n\n{{#if loanAmount}}\n  Loan Amount is present.
{{else}}
  Loan Amount is not present.
{{/if}}\n
{{#if interestRate}}\n  Interest Rate is present.
{{else}}
  Interest Rate is not present.
{{/if}}\n
{{#if loanTerm}}\n  Loan Term is present.
{{else}}
  Loan Term is not present.
{{/if}}\n\n{{#if monthlyPayment}}\n  Monthly Payment is present.
{{else}}
  Monthly Payment is not present.
{{/if}}`,
});

const paymentTooltipFlow = ai.defineFlow(
  {
    name: 'paymentTooltipFlow',
    inputSchema: PaymentTooltipInputSchema,
    outputSchema: PaymentTooltipOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
