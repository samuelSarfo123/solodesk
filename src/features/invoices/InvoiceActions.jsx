import { Link } from "react-router-dom";
import Button from "../../components/ui/Button";
import { todayISO, toThousandths } from "./invoicesUtils";
export default function InvoiceActions({
  invoice,
  isPending,
  onIssue,
  onRecordPayment
}) {
  const canRecord = invoice.status === "issued" && toThousandths(invoice.balance_due) > 0n && invoice.issue_date <= todayISO();
  return <div className="invoice-actions">
      {invoice.status === "draft" && <>
        {isPending ? 
        <Button variant="secondary" disabled>
            Edit draft
        </Button> : 
        <Link className="invoice-action-link" to={`/invoices/${invoice.id}/edit`}>
            Edit draft
        </Link>}
        <Button onClick={onIssue} disabled={isPending || toThousandths(invoice.total) <= 0n}>
            Issue invoice
        </Button>
      </>}
      {canRecord && 
      <Button onClick={onRecordPayment} disabled={isPending}>
        Record payment
    </Button>
    }
    </div>;
}