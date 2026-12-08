import StatusBadge from "../../components/ui/StatusBadge";
import InvoiceTotals from "./InvoiceTotals";
import { formatDate, formatMoney, previewLineTotal, previewMoney } from "./invoicesUtils";
export default function InvoicePreview({
  invoice,
  isLive = false
}) {
  const isDraft = invoice.status === "draft";
  return (
  <section className="invoice-preview" aria-label={isLive ? "Unsaved invoice preview" : "Invoice preview"}>
      <div className="invoice-preview-top">
        <div>
            <h2>
                Invoice {invoice.invoice_number || "—"}
            </h2>
                <p>
                    {isLive ? "Unsaved draft preview" : "Billing record"}
                </p>
        </div>
        <StatusBadge status={invoice.display_status || invoice.status} />
      </div>
      <div className="invoice-parties">
        <div>
            <h3>From</h3>
        <p>
            {invoice.seller_name || "Your business"}
        </p>
        <p className="invoice-multiline">
            {invoice.seller_address}
        </p>
        </div>
        <div>
            <h3>Bill to</h3>
            <p>
                {invoice.bill_to_name || "Choose a client"}
            </p>
            <p className="invoice-multiline">
                {invoice.bill_to_address}
            </p>
        </div>
        <div>
            <h3>Dates</h3>
            <p>
                Issued: {formatDate(invoice.issue_date)}
            </p>
            <p>
                Due: {formatDate(invoice.due_date)}
            </p>
        </div>
      </div>
      <div className="invoice-table-wrapper">
        <table className="invoice-table">
          <caption className="sr-only">Invoice line items</caption>
          <thead>
            <tr>
                <th scope="col">Description</th>
                <th scope="col">
                    Quantity
                </th>
                <th scope="col">
                    Unit price
                </th>
                <th scope="col">Total</th>
            </tr>
        </thead>
          <tbody>
            {invoice.items.map(item => <tr key={item.id || item.rowId}>
              <td>
                {item.description || "Item description"}
              </td>
              <td>{item.quantity || "—"}</td>
              <td>{isLive ? previewMoney(item.unit_price) : formatMoney(item.unit_price)}</td>
              <td>{formatMoney(isLive ? previewLineTotal(item) : item.line_total)}</td>
            </tr>)}
            </tbody>
        </table>
      </div>
      <InvoiceTotals total={invoice.total} amountPaid={invoice.amount_paid} balanceDue={invoice.balance_due} isDraft={isDraft} />
      {invoice.notes && 
      <div className="invoice-notes">
        <h3>Notes</h3>
        <p className="invoice-multiline">
            {invoice.notes}
        </p>
     </div>
     }
    </section>
    )
}
