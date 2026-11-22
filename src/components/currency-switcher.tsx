import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { currencyCodes, normalizeCurrency, type CurrencyCode } from "@/lib/currency-data";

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
  return <div className="inline-flex items-center border border-border bg-background p-0.5" aria-label="Price currency">{currencyCodes.map((item) => <Button key={item} type="button" variant={currency === item ? "secondary" : "text"} size="sm" className="h-7 min-w-10 px-2 text-xs" aria-pressed={currency === item} onClick={() => chooseCurrency(item)}>{item}</Button>)}</div>;
}