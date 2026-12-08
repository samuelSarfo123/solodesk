import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import LoadingState from "../../components/ui/LoadingState";
import PageHeading from "../../components/ui/PageHeading";
import InvoiceForm from "./InvoiceForm";
import { getInvoiceById, getInvoiceOptions, saveInvoiceDraft } from "./invoicesService";
import "./invoices.css";
export default function InvoiceEditor() {
  const {
    invoiceId
  } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const saving = useRef(false);
  useEffect(() => {
    let ignore = false;
    setIsLoading(true);
    setLoadError("");
    setData(null);
    setSaveError("");
    async function load() {
      try {
        const [options, invoice] = await Promise.all([getInvoiceOptions(), invoiceId ? getInvoiceById(invoiceId) : Promise.resolve(null)]);
        if (!ignore) setData({
          options,
          invoice
        });
      } catch (error) {
        console.error("Could not load invoice editor:", error);
        if (!ignore) setLoadError("We couldn’t load the invoice editor. Please try again.");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [invoiceId, retryCount]);
  async function handleSave(values) {
    if (saving.current) return;
    saving.current = true;
    setIsSaving(true);
    setSaveError("");
    try {
      const savedId = await saveInvoiceDraft(values, invoiceId);
      navigate(`/invoices/${savedId}`, {
        replace: true
      });
    } catch (error) {
      console.error("Could not save invoice:", error);
      setSaveError(error.code ? "Couldn’t save the draft. Check your connection and billing details, then try again." : error.message);
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  }
  if (isLoading) return <LoadingState message="Loading invoice editor…" />;
  if (loadError) return <ErrorState message={loadError} onRetry={() => setRetryCount(count => count + 1)} />;
  if (invoiceId && !data.invoice) return <EmptyState title="Invoice unavailable" description="This invoice does not exist or is not accessible to your account." action={<Link to="/invoices">Back to invoices</Link>} />;
  if (data.invoice && data.invoice.status !== "draft") return <EmptyState title="Invoice is locked" description="Only draft invoices can be edited." action={<Link to={`/invoices/${invoiceId}`}>View invoice</Link>} />;
  if (!data.options.clients.length) return <EmptyState title="Add an active client first" description="An invoice must belong to a client." action={<Link to="/clients">Go to clients</Link>} />;
  return <section className="invoices-page">
      <PageHeading title={invoiceId ? "Edit draft" : "Create invoice"} description="Save a draft, review its details, then issue it from the invoice page." />
      <p className="invoice-help">Saving copies the current client and business billing details into this draft. Draft changes are saved only when you choose Save draft.</p>
      <InvoiceForm key={invoiceId || "new"} initialInvoice={data.invoice} options={data.options} isPending={isSaving} error={saveError} onSubmit={handleSave} onCancel={() => navigate(invoiceId ? `/invoices/${invoiceId}` : "/invoices")} />
    </section>;
}
