"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Landmark,
  Percent,
  CalendarClock,
  RotateCcw,
  Info,
  Loader2,
} from 'lucide-react';
import { getPaymentTooltip } from '@/ai/flows/payment-amount-tooltip';

export default function MortgageCalculator() {
  const [loanAmount, setLoanAmount] = useState<string>('300000');
  const [interestRate, setInterestRate] = useState<string>('6.5');
  const [loanTerm, setLoanTerm] = useState<string>('30');
  const [monthlyPayment, setMonthlyPayment] = useState<number | null>(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const calculatePayment = useCallback(async () => {
    const P = parseFloat(loanAmount);
    const annualRate = parseFloat(interestRate);
    const termYears = parseInt(loanTerm, 10);

    if (P > 0 && annualRate > 0 && termYears > 0) {
      setIsLoading(true);
      const i = annualRate / 100 / 12;
      const n = termYears * 12;
      const M = P * (i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
      
      setMonthlyPayment(M);

      try {
        const tooltipResult = await getPaymentTooltip({
          loanAmount: P,
          interestRate: annualRate,
          loanTerm: termYears,
          monthlyPayment: M,
        });
        setShowTooltip(tooltipResult.displayTooltip);
      } catch (error) {
        console.error("AI Tooltip Error:", error);
        setShowTooltip(true); // Default to showing tooltip on error
      } finally {
        setIsLoading(false);
      }
    } else {
      setMonthlyPayment(null);
      setShowTooltip(false);
      setIsLoading(false);
    }
  }, [loanAmount, interestRate, loanTerm]);

  useEffect(() => {
    const handler = setTimeout(() => {
      calculatePayment();
    }, 500); // Debounce calculation

    return () => {
      clearTimeout(handler);
    };
  }, [calculatePayment]);

  const handleClear = () => {
    setLoanAmount('');
    setInterestRate('');
    setLoanTerm('30');
    setMonthlyPayment(null);
    setShowTooltip(false);
  };

  const formattedPayment = useMemo(() => {
    if (monthlyPayment === null) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(monthlyPayment);
  }, [monthlyPayment]);

  return (
    <div className="w-full max-w-md space-y-6">
      <header className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-primary font-headline">
          Mortgage Pilot
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          A simple way to estimate your monthly mortgage payment.
        </p>
      </header>

      <Card className="overflow-hidden shadow-lg">
        <CardHeader>
          <CardTitle>Calculation Details</CardTitle>
          <CardDescription>
            Enter your loan details to get an estimate.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="loanAmount" className="flex items-center gap-2">
                <Landmark className="h-4 w-4" />
                Loan Amount ($)
              </Label>
              <Input
                id="loanAmount"
                type="number"
                placeholder="e.g., 300000"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interestRate" className="flex items-center gap-2">
                <Percent className="h-4 w-4" />
                Interest Rate (%)
              </Label>
              <Input
                id="interestRate"
                type="number"
                placeholder="e.g., 6.5"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4" />
                Loan Term (Years)
              </Label>
              <RadioGroup
                value={loanTerm}
                onValueChange={setLoanTerm}
                className="flex items-center gap-4 pt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="15" id="term15" />
                  <Label htmlFor="term15">15</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="20" id="term20" />
                  <Label htmlFor="term20">20</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="30" id="term30" />
                  <Label htmlFor="term30">30</Label>
                </div>
              </RadioGroup>
            </div>
          </form>
        </CardContent>
        <CardFooter className="bg-muted/50 p-4">
          <Button
            onClick={handleClear}
            variant="outline"
            className="w-full"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Clear All
          </Button>
        </CardFooter>
      </Card>
      
      {(monthlyPayment !== null || isLoading) && (
        <Card className="text-center shadow-lg transition-all duration-500 ease-in-out animate-in fade-in-0 zoom-in-95">
          <CardHeader>
            <CardDescription>Your estimated monthly payment</CardDescription>
          </CardHeader>
          <CardContent className="pb-6">
            {isLoading ? (
              <div className="flex justify-center items-center h-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : (
              <div className="flex justify-center items-center gap-2">
                <p className="text-5xl font-bold text-accent font-headline">
                  {formattedPayment}
                </p>
                {showTooltip && (
                  <TooltipProvider>
                    <Tooltip delayDuration={0}>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                          <Info className="h-5 w-5 text-muted-foreground" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs">
                          Excludes taxes, insurance, and other fees.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
