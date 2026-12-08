import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import LoadingState from "../../components/ui/LoadingState";
import Modal from "../../components/ui/Modal";
import PageHeading from "../../components/ui/PageHeading";

import ProjectForm from "./ProjectForm";
import ProjectsTable from "./ProjectsTable";

import {
  createProject,
  getProjectClients,
  getProjects,
} from "./ProjectsService";



export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadProjects() {
      setIsLoading(true);
      setLoadError("");

      try {
        const [projectData, clientData] = await Promise.all([
          getProjects(),
          getProjectClients(),
        ]);

        if (!ignore) {
          setProjects(projectData);
          setClients(clientData);
        }
      } catch (error) {
        console.error("Could not load projects:", error);

        if (!ignore) {
          setLoadError(
            "We couldn’t load your projects. Please try again."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  function handleAddProject() {
    setSaveError("");
    setIsFormOpen(true);
  }

  function handleCloseForm() {
    if (isSaving) return;

    setIsFormOpen(false);
    setSaveError("");
  }

  async function handleSubmitProject(values) {
    if (isSaving) return;

    setIsSaving(true);
    setSaveError("");

    try {
      const project = await createProject(values);

      setProjects((previous) => [project, ...previous]);
      setSearchTerm("");
      setStatusFilter("all");
      setIsFormOpen(false);
    } catch (error) {
      console.error("Could not save project:", error);

      setSaveError(
        "We couldn’t save this project. Check the details and try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  const query = searchTerm.trim().toLowerCase();

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = [
      project.title,
      project.client?.name,
      project.client?.company,
    ].some((value) => (value ?? "").toLowerCase().includes(query));

    const matchesStatus =
      statusFilter === "all" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const controlsDisabled = isLoading || Boolean(loadError);

  return (
    <section className="projects-page" aria-label="Projects">
      <PageHeading
        title="Projects"
        description="Organise your work and track project progress."
        action={
          <Button
            onClick={handleAddProject}
            disabled={controlsDisabled || clients.length === 0}
          >
            Add project
          </Button>
        }
      />

      {!isLoading && !loadError && clients.length === 0 && (
        <p className="projects-notice">
          Add an active client before creating a project.{" "}
          <Link to="/clients">Go to clients</Link>
        </p>
      )}

      <div className="projects-panel">
        <div className="projects-toolbar">
          <label className="projects-search">
            <span className="sr-only">
              Search by project or client
            </span>

            <input
              type="search"
              placeholder="Search projects…"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              disabled={controlsDisabled}
            />
          </label>

          <label className="projects-filter">
            <span className="sr-only">Filter by project status</span>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              disabled={controlsDisabled}
            >
              <option value="all">All statuses</option>
              <option value="planned">Planned</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>

          {!isLoading && !loadError && (
            <p className="projects-count">
              {filteredProjects.length}{" "}
              {filteredProjects.length === 1 ? "project" : "projects"}
            </p>
          )}
        </div>

        {isLoading ? (
          <LoadingState message="Loading projects…" />
        ) : loadError ? (
          <ErrorState
            title="Couldn’t load projects"
            message={loadError}
            onRetry={() => setRetryCount((count) => count + 1)}
          />
        ) : projects.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Create a project using the button above."
          />
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            title="No matching projects"
            description="Try another search or change the status filter."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <ProjectsTable projects={filteredProjects} />
        )}
      </div>

      <Modal
        isOpen={isFormOpen}
        title="Add project"
        isPending={isSaving}
        onClose={handleCloseForm}
      >
        {isFormOpen && (
          <ProjectForm
            clients={clients}
            onSubmit={handleSubmitProject}
            onCancel={handleCloseForm}
            isPending={isSaving}
            error={saveError}
          />
        )}
      </Modal>
    </section>
  );
}