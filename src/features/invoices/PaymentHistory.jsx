import EmptyState from "../../components/ui/EmptyState";
import { formatDate, formatMoney } from "./invoicesUtils";
export default function PaymentHistory({
  payments
}) {
  return <section className="invoice-list-panel" aria-label="Payment history">
      <div className="invoice-section-heading">
        <h2>
            Payment history
         </h2>
         <p>
            Payments you have manually recorded.
         </p>
         </div>
      {!payments.length ? 
      <EmptyState 
      title="No payments recorded" description="Recorded payments will appear here." 
      /> : 
      <div className="invoice-table-wrapper">
        <table className="invoice-table">
          <caption className="sr-only">
            Recorded payments for this invoice
        </caption>
          <thead>
            <tr>
                <th scope="col">Date</th>
                <th scope="col">Reference</th>
                <th scope="col">Amount</th>
            </tr>
            </thead>
          <tbody>
            {payments.map(payment => <tr key={payment.id}>
                <td>
                    {formatDate(payment.payment_date)}
                </td>
                 <td>
                    {payment.reference || "—"}
                </td>
                <td className="invoice-money">
                    {formatMoney(payment.amount)}
                    </td>
                    </tr>
                )}
                </tbody>
        </table>
        </div>
        }
    </section>;
}