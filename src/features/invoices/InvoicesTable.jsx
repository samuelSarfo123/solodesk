import { Link } from "react-router-dom";
import StatusBadge from "../../components/ui/StatusBadge";
import { formatDate, formatMoney } from "./invoicesUtils";
export default function InvoicesTable({
  invoices
}) {
  return <div className="invoice-table-wrapper">
      <table className="invoice-table">
        <caption className="sr-only">Your invoices</caption>
        <thead><tr><th scope="col">Invoice</th><th scope="col">Client</th><th scope="col">Due date</th><th scope="col">Total</th><th scope="col">Balance</th><th scope="col">Status</th></tr></thead>
        <tbody>{invoices.map(invoice => <tr key={invoice.id}>
            <th scope="row"><Link to={`/invoices/${invoice.id}`}>{invoice.invoice_number}</Link></th>
            <td>{invoice.bill_to_name}</td><td>{formatDate(invoice.due_date)}</td>
            <td className="invoice-money">{formatMoney(invoice.total)}</td>
            <td className="invoice-money">{invoice.status === "issued" ? formatMoney(invoice.balance_due) : "—"}</td>
            <td><StatusBadge status={invoice.display_status} /></td>
          </tr>)}</tbody>
      </table>
    </div>;
}