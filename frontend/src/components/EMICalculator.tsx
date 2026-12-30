"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { formatExactINR, formatINR } from "@/lib/api";

interface EMICalculatorProps {
  defaultPriceInr?: number;
  vehicleLabel?: string;
}

export function EMICalculator({
  defaultPriceInr = 9900000,
  vehicleLabel = "Land Rover Defender 110",
}: EMICalculatorProps) {
  const [price, setPrice] = useState(defaultPriceInr);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(9.0);
  const [tenureMonths, setTenureMonths] = useState(60);

  const stats = useMemo(() => {
    const downPayment = Math.round((price * downPaymentPct) / 100);
    const principal = Math.max(price - downPayment, 0);
    const r = interestRate / 12 / 100;
    const factor = Math.pow(1 + r, tenureMonths);
    const emi = principal > 0 ? (principal * r * factor) / (factor - 1) : 0;
    const totalPayable = emi * tenureMonths;
    const totalInterest = totalPayable - principal;
    return {
      downPayment,
      principal,
      emi: Math.round(emi),
      totalPayable: Math.round(totalPayable),
      totalInterest: Math.round(totalInterest),
    };
  }, [price, downPaymentPct, interestRate, tenureMonths]);

  const principalPct =
    stats.totalPayable > 0
      ? Math.round((stats.principal / stats.totalPayable) * 100)
      : 100;

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-acid">
            Financial Structuring
          </p>
          <h3 className="font-display text-2xl font-bold text-white">
            EMI &amp; Ownership Calculator
          </h3>
          <p className="text-xs text-white/60">Indicative Indian auto loan estimate for {vehicleLabel}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cobalt/20 border border-cobalt/50 text-acid">
          <Calculator className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="text-white/70">Ex-Showroom Price</span>
              <span className="font-mono font-bold text-acid">{formatINR(price)}</span>
            </div>
            <input
              type="range"
              min={3500000}
              max={27000000}
              step={100000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full accent-acid"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="text-white/70">Down Payment ({downPaymentPct}%)</span>
              <span className="font-mono font-bold text-white">{formatINR(stats.downPayment)}</span>
            </div>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={downPaymentPct}
              onChange={(e) => setDownPaymentPct(Number(e.target.value))}
              className="w-full accent-cobalt"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-white/70">Interest Rate</span>
                <span className="font-mono font-bold text-white">{interestRate.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={7.5}
                max={14.0}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full accent-cobalt"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-white/70">Tenure</span>
                <span className="font-mono font-bold text-white">{tenureMonths} mo</span>
              </div>
              <input
                type="range"
                min={12}
                max={84}
                step={12}
                value={tenureMonths}
                onChange={(e) => setTenureMonths(Number(e.target.value))}
                className="w-full accent-acid"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-midnight/80 p-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-white/55">
              Estimated Monthly EMI
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold text-acid">
              {formatExactINR(stats.emi)}
              <span className="text-sm font-normal text-white/50"> /mo</span>
            </p>
          </div>

          <div className="my-5 space-y-2">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-cobalt transition-all"
                style={{ width: `${principalPct}%` }}
              />
            </div>
            <div className="flex justify-between font-mono text-[11px] text-white/60">
              <span>Principal ({principalPct}%)</span>
              <span>Interest ({100 - principalPct}%)</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs">
            <div>
              <p className="text-white/50">Loan Amount</p>
              <p className="font-mono font-semibold text-white">{formatINR(stats.principal)}</p>
            </div>
            <div>
              <p className="text-white/50">Total Interest</p>
              <p className="font-mono font-semibold text-white">{formatINR(stats.totalInterest)}</p>
            </div>
            <div>
              <p className="text-white/50">Total Payable</p>
              <p className="font-mono font-semibold text-acid">{formatINR(stats.totalPayable)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
