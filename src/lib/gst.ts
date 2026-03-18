type GSTLineItem = {
  qty: number;
  pricePerUnit: number;
  gstRate: number;
};

export function calculateGST<T extends GSTLineItem>(items: T[], buyerState: string) {
  const sellerState = process.env.SELLER_STATE || "";
  const sameState = buyerState.trim().toLowerCase() === sellerState.trim().toLowerCase();

  return items.map((item) => {
    const taxableValue = item.qty * item.pricePerUnit;
    const gstAmt = taxableValue * (item.gstRate / 100);

    return {
      ...item,
      taxableValue,
      cgst: sameState ? gstAmt / 2 : 0,
      sgst: sameState ? gstAmt / 2 : 0,
      igst: sameState ? 0 : gstAmt,
      total: taxableValue + gstAmt
    };
  });
}
