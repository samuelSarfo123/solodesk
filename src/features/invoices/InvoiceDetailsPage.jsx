import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import LoadingState from "../../components/ui/LoadingState";
import Modal from "../../components/ui/Modal";
import PageHeading from "../../components/ui/PageHeading";
import InvoiceActions from "./InvoiceActions";
import InvoicePreview from "./InvoicePreview";
import PaymentHistory from "./PaymentHistory";
import RecordPaymentForm from "./RecordPaymentForm";
import { getInvoiceById, issueInvoice } from "./invoicesService";
import { getPaymentHistory, recordPayment } from "./paymentsService";
import "./invoices.css";
export default function InvoiceDetailsPage() {
  const {
    invoiceId
  } = useParams();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [isIssueOpen, setIsIssueOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const saving = useRef(false);
  const currentId = useRef(invoiceId);
  currentId.current = invoiceId;
  useEffect(() => {
    let ignore = false;
    setIsLoading(true);
    setLoadError("");
    setData(null);
    setActionError("");
    setIsIssueOpen(false);
    setIsPaymentOpen(false);
    async function load() {
      try {
        const [invoice, payments] = await Promise.all([getInvoiceById(invoiceId), getPaymentHistory(invoiceId)]);
        if (!ignore) setData({
          invoice,
          payments
        });
      } catch (error) {
        console.error("Could not load invoice:", error);
        if (!ignore) setLoadError("We couldn’t load this invoice. If you just saved a change, refresh before trying the action again.");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [invoiceId, retryCount]);
  async function handleAction(operation, successMessage) {
    if (saving.current) return;
    const startedId = invoiceId;
    saving.current = true;
    setIsPending(true);
    setActionError("");
    setNotice("");
    try {
      await operation();
      if (currentId.current === startedId) {
        setIsIssueOpen(false);
        setIsPaymentOpen(false);
        setNotice(successMessage);
        setRetryCount(count => count + 1);
      }
    } catch (error) {
      console.error("Invoice action failed:", error);
      if (currentId.current === startedId) setActionError(error.code ? "The action could not be completed. Refresh the invoice to check its current state before retrying." : error.message);
    } finally {
      saving.current = false;
      setIsPending(false);
    }
  }
  if (isLoading) return <LoadingState message="Loading invoice…" />;
  if (loadError) return <ErrorState title="Couldn’t load invoice" message={loadError} onRetry={() => setRetryCount(count => count + 1)} />;
  if (!data?.invoice) return <EmptyState title="Invoice unavailable" description="This invoice does not exist or is not accessible to your account." action={<Link to="/invoices">Back to invoices</Link>} />;
  const {
    invoice,
    payments
  } = data;
  return <section className="invoices-page">
      <Link className="invoice-back-link" to="/invoices">← Back to invoices</Link>
      <PageHeading title={invoice.invoice_number} description={invoice.bill_to_name} action={<InvoiceActions invoice={invoice} isPending={isPending} onIssue={() => {
      setActionError("");
      setIsIssueOpen(true);
    }} onRecordPayment={() => {
      setActionError("");
      setIsPaymentOpen(true);
    }} />} />
      {notice && <p className="invoice-success" role="status">{notice}</p>}
      {invoice.status === "draft" && <p className="invoice-help">This draft is editable. Issuing locks its billing details and line items. Issuing does not send an email.</p>}
      {invoice.status === "void" && <p className="invoice-help">This invoice is void. Its historical figures remain visible; no payment is due.</p>}
      <InvoicePreview invoice={invoice.status === "void" ? {
      ...invoice,
      balance_due: "0"
    } : invoice} />
      <PaymentHistory payments={payments} />
      <ConfirmDialog isOpen={isIssueOpen} title="Issue this invoice?" description="Check the client, dates, and amounts. Once issued, the billing details and line items are locked." confirmLabel="Issue invoice" variant="primary" isPending={isPending} error={actionError} onConfirm={() => handleAction(() => issueInvoice(invoice.id), "Invoice issued.")} onClose={() => {
      if (!isPending) setIsIssueOpen(false);
    }} />
      <Modal isOpen={isPaymentOpen} title="Record payment" isPending={isPending} onClose={() => {
      if (!isPending) setIsPaymentOpen(false);
    }}>
        {isPaymentOpen && <RecordPaymentForm invoice={invoice} isPending={isPending} error={actionError} onCancel={() => {
        if (!isPending) setIsPaymentOpen(false);
      }} onSubmit={values => handleAction(() => recordPayment(invoice, values), "Payment recorded.")} />}
      </Modal>
    </section>;
}
