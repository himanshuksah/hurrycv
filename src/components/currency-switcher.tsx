import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { currencyCodes, currencyOptions, normalizeCurrency, type CurrencyCode } from "@/lib/currency-data";

const storageKey = "hurrycv-currency";

export function useCurrencyPreference() {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  useEffect(() => {
    const update = () => setCurrency(normalizeCurrency(window.localStorage.getItem(storageKey)));
    update();
    window.addEventListener("hurrycv-currency-change", update);
    return () => window.removeEventListener("hurrycv-currency-change", update);
  }, []);
  const chooseCurrency = (next: CurrencyCode) => {
    window.localStorage.setItem(storageKey, next);
    setCurrency(next);
    window.dispatchEvent(new Event("hurrycv-currency-change"));
  };
  return { currency, chooseCurrency };
}

export function CurrencySwitcher() {
  const { currency, chooseCurrency } = useCurrencyPreference();
  return <div className="inline-flex items-center border border-border bg-background p-1 shadow-card" aria-label="Choose a price currency">{currencyCodes.map((item) => <Button key={item} type="button" variant={currency === item ? "secondary" : "text"} size="sm" className="h-9 gap-2 px-3 text-xs font-bold" aria-pressed={currency === item} onClick={() => chooseCurrency(item)}><span aria-hidden="true" className="text-base leading-none">{currencyOptions[item].flag}</span>{item}</Button>)}</div>;
}