import { useState } from "react";

import { Button } from "@/components/ui/button";
import { currencyCodes, currencyOptions, normalizeCurrency, type CurrencyCode } from "@/lib/currency-data";

export function useCurrencyPreference() {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const chooseCurrency = (next: CurrencyCode) => setCurrency(next);
  return { currency, chooseCurrency };
}

export function CurrencySwitcher({ currency: selectedCurrency, onCurrencyChange }: { currency?: CurrencyCode; onCurrencyChange?: (currency: CurrencyCode) => void }) {
  const preference = useCurrencyPreference();
  const currency = selectedCurrency ?? preference.currency;
  const chooseCurrency = onCurrencyChange ?? preference.chooseCurrency;
  return <div className="inline-flex items-center border border-border bg-background p-1 shadow-card" aria-label="Choose a price currency">{currencyCodes.map((item) => <Button key={item} type="button" variant={currency === item ? "secondary" : "text"} size="sm" className="h-9 gap-2 px-3 text-xs font-bold" aria-pressed={currency === item} onClick={() => chooseCurrency(item)}><span aria-hidden="true" className="text-base leading-none">{currencyOptions[item].flag}</span>{item}</Button>)}</div>;
}