import { useEffect, useState } from "react";
import { SlPeople } from "react-icons/sl";

import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import LoadingState from "../../components/ui/LoadingState";
import Modal from "../../components/ui/Modal";
import PageHeading from "../../components/ui/PageHeading";
import ClientForm from "./ClientForm";
import ClientsTable from "./ClientsTable";
import { getClients, createClient } from "./ClientsService";
import "./clients.css"


export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [isClientFormOpen, setIsClientFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadClients() {
      setIsLoading(true);
      setLoadError("");

      try {
        const data = await getClients();

        if (!ignore) {
          setClients(data);
        }
      } catch (err) {
        console.error("Could not load clients:", err);

        if (!ignore) {
          setLoadError(
            "We couldn’t load your clients. Make sure you are signed in and try again."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadClients();

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  function handleAddClient() {
    setSaveError("");
    setIsClientFormOpen(true);
  }

  function handleCloseForm() {
    if (!isSaving) {
      setIsClientFormOpen(false);
    }
  }

  async function handleSubmitClient(clientData) {
    if (isSaving) return;

    setIsSaving(true);
    setSaveError("");

    try {
      const savedClient = await createClient(clientData);

      setClients((previous) => [savedClient, ...previous]);
      setSearchTerm("");
      setIsClientFormOpen(false);
    } catch (err) {
      console.error("Could not save client:", err);

      setSaveError(
        "We couldn’t save this client. Your entries are still here—please try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  const query = searchTerm.trim().toLowerCase();

  const filteredClients = clients.filter((client) =>
    [client.name, client.company, client.email].some((value) =>
      (value ?? "").toLowerCase().includes(query)
    )
  );

  return (
    <section className="clients-page" aria-label="Clients">
      <PageHeading
        title="Clients"
        description="Manage your client relationships."
        action={
          <Button
            onClick={handleAddClient}
            disabled={isLoading || Boolean(loadError)}
          >
            Add client
          </Button>
        }
      />

      <div className="clients-panel">
        <div className="clients-toolbar">
          <label className="clients-search">
            <span className="sr-only">
              Search clients by name, company or email
            </span>

            <input
              type="search"
              placeholder="Search clients…"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              disabled={isLoading || Boolean(loadError)}
            />
          </label>

          {!isLoading && !loadError && (
            <p className="clients-count">
              {filteredClients.length}{" "}
              {filteredClients.length === 1 ? "client" : "clients"}
            </p>
          )}
        </div>

        {isLoading ? (
          <LoadingState message="Loading clients…" />
        ) : loadError ? (
          <ErrorState
            title="Couldn’t load clients"
            message={loadError}
            onRetry={() => setRetryCount((count) => count + 1)}
          />
        ) : clients.length === 0 ? (
          <EmptyState
            icon={<SlPeople />}
            title="No clients yet"
            description="Add your first client using the button above."
          />
        ) : filteredClients.length === 0 ? (
          <EmptyState
            title="No matching clients"
            description="Try another name, company or email."
            action={
              <Button
                variant="secondary"
                onClick={() => setSearchTerm("")}
              >
                Clear search
              </Button>
            }
          />
        ) : (
          <ClientsTable clients={filteredClients} />
        )}
      </div>

      <Modal
        isOpen={isClientFormOpen}
        title="Add client"
        isPending={isSaving}
        onClose={handleCloseForm}
      >
        {isClientFormOpen && (
          <ClientForm
            onSubmit={handleSubmitClient}
            onCancel={handleCloseForm}
            isPending={isSaving}
            error={saveError}
          />
        )}
      </Modal>
    </section>
  );
}