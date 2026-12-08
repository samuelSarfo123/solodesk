import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import LoadingState from "../../components/ui/LoadingState";
import PageHeading from "../../components/ui/PageHeading";
import InvoicesTable from "./InvoicesTable";
import { getInvoices } from "./invoicesService";
import "./invoices.css";
export default function InvoicesPage() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  useEffect(() => {
    let ignore = false;
    setIsLoading(true);
    setError("");
    async function load() {
      try {
        const data = await getInvoices();
        if (!ignore) setInvoices(data);
      } catch (error) {
        console.error("Could not load invoices:", error);
        if (!ignore) setError("We couldn’t load your invoices. Please try again.");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [retryCount]);
  const query = search.trim().toLowerCase();
  const filtered = invoices.filter(invoice => [invoice.invoice_number, invoice.bill_to_name].some(value => value.toLowerCase().includes(query)) && (status === "all" || invoice.display_status === status));
  return <section className="invoices-page">
      <PageHeading title="Invoices" description="Manage billing, balances, and recorded payments." action={<Button onClick={() => navigate("/invoices/new")}>Create invoice</Button>} />
      <div className="invoice-list-panel">
        <div className="invoices-toolbar">
          <label className="invoices-search"><span className="sr-only">Search invoice number or client</span>
            <input type="search" placeholder="Search invoices…" value={search} onChange={event => setSearch(event.target.value)} disabled={isLoading || Boolean(error)} />
          </label>
          <label><span className="sr-only">Filter invoice status</span>
            <select value={status} onChange={event => setStatus(event.target.value)} disabled={isLoading || Boolean(error)}>
              <option value="all">All statuses</option><option value="draft">Draft</option><option value="issued">Issued</option>
              <option value="partially_paid">Partially paid</option><option value="paid">Paid</option><option value="overdue">Overdue</option><option value="void">Void</option>
            </select>
          </label>
          {!isLoading && !error && <p className="invoices-count">{filtered.length} {filtered.length === 1 ? "invoice" : "invoices"}</p>}
        </div>
        {isLoading ? <LoadingState message="Loading invoices…" /> : error ? <ErrorState message={error} onRetry={() => setRetryCount(count => count + 1)} /> : !invoices.length ? <EmptyState title="No invoices yet" description="Create your first invoice using the button above." /> : !filtered.length ? <EmptyState title="No matching invoices" description="Change your search or status filter." action={<Button variant="secondary" onClick={() => {
        setSearch("");
        setStatus("all");
      }}>Clear filters</Button>} /> : <InvoicesTable invoices={filtered} />}
      </div>
    </section>;
}