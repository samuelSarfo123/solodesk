import EmptyState from "../../components/ui/EmptyState";
import StatusBadge from "../../components/ui/StatusBadge";

export default function OutstandingInvoices({
  invoices,
  formatMoney,
}) {
  return (
    <section
      className="dashboard-panel"
      aria-labelledby="outstanding-invoices-title"
    >
      <div className="dashboard-panel-heading">
        <h2 id="outstanding-invoices-title">
          Outstanding invoices
        </h2>
        <p>Up to five, ordered by due date</p>
      </div>

      {invoices.length === 0 ? (
        <EmptyState
          title="No outstanding invoices"
          description="Your issued invoices have no unpaid balances."
        />
      ) : (
        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <caption className="sr-only">
              Outstanding invoice balances
            </caption>

            <thead>
              <tr>
                <th scope="col">Invoice</th>
                <th scope="col">Client</th>
                <th scope="col">Balance</th>
                <th scope="col">Status</th>
              </tr>
            </thead>

            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <th scope="row">{invoice.invoice_number}</th>
                  <td>{invoice.bill_to_name}</td>
                  <td className="dashboard-money">
                    {formatMoney(invoice.balance_due)}
                  </td>
                  <td>
                    <StatusBadge status={invoice.display_status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}