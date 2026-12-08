import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import LoadingState from "../../components/ui/LoadingState";
import PageHeading from "../../components/ui/PageHeading";

import { getClientById } from "./ClientsService";


export default function ClientDetailsPage() {
  const { clientId } = useParams();

  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  

  useEffect(() => {
    let ignore = false;

    async function loadClient() {
      setIsLoading(true);
      setError("");
      setClient(null);

      try {
        const data = await getClientById(clientId);

        if (!ignore) {
          setClient(data);
        }
      } catch (err) {
        console.error("Could not load client:", err);

        if (!ignore) {
          setError("We couldn’t load this client. Please try again.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadClient();

    return () => {
      ignore = true;
    };
  }, [clientId, retryCount]);

  if (isLoading) {
    return <LoadingState message="Loading client…" />;
  }

  if (error) {
    return (
      <ErrorState
        title="Couldn’t load client"
        message={error}
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  if (!client) {
    return (
      <EmptyState
        title="Client unavailable"
        description="This client does not exist or is not accessible to your account."
        action={<Link to="/clients">Back to clients</Link>}
      />
    );
  }

  return (
    <section className="client-details">
      <Link className="client-back-link" to="/clients">
        ← Back to clients
      </Link>

      <PageHeading
        title={client.name}
        description={client.company || "Client details"}
      />

      <div className="client-details-card">
        {client.archived_at && (
          <p className="client-archived-notice">
            This client is archived.
          </p>
        )}

        <dl className="client-details-list">
          <div>
            <dt>Company</dt>
            <dd>{client.company || "Not provided"}</dd>
          </div>

          <div>
            <dt>Email</dt>
            <dd>{client.email || "Not provided"}</dd>
          </div>

          <div>
            <dt>Phone</dt>
            <dd>{client.phone || "Not provided"}</dd>
          </div>

          <div>
            <dt>Address</dt>
            <dd>{client.address || "Not provided"}</dd>
          </div>

          <div>
            <dt>Notes</dt>
            <dd>{client.notes || "No notes added"}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}