import { formatMoney } from "./invoicesUtils";
export default function InvoiceTotals({
  total,
  amountPaid = "0",
  balanceDue = total,
  isDraft = false
}) {
  return <dl className="invoice-totals">
      <div>
        <dt>{isDraft ? "Draft total" : "Invoice total"}</dt>
        <dd>{formatMoney(total)}</dd>
     </div>
      {!isDraft && <div><dt>Payments recorded</dt>
      <dd>{formatMoney(amountPaid)}
        </dd>
    </div>}
      {!isDraft && 
      <div className="invoice-totals-balance">
        <dt>Balance due
        </dt>
     <dd>
        {formatMoney(balanceDue)}
        </dd>
        </div>
        }
    </dl>;
}