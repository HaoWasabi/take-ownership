interface MoneyProps {
  value: number;
  className?: string;
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    currencyDisplay: 'symbol',
  }).format(value);
}

export function Money({ value, className }: MoneyProps) {
  return <span className={className}>{formatMoney(value)}</span>;
}
