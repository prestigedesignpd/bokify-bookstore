export function formatUsdPrice(priceCents: number): string {
  const dollars = priceCents / 100
  return `$ ${dollars.toFixed(2)} USD`
}

export function formatBookCount(count: number): string {
  return `${count.toLocaleString('en-US')} Books`
}
