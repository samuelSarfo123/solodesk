import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import LoadingState from "../../components/ui/LoadingState";
import PageHeading from "../../components/ui/PageHeading";
import StatusBadge from "../../components/ui/StatusBadge";

import { getProjectById } from "./ProjectsService";

import "./project.css";

const moneyFormatter = new Intl.NumberFormat("en-KW", {
  style: "currency",
  currency: "KWD",
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

function formatDate(value) {
  if (!value) return "Not set";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
  }).format(new Date(`${value}T00:00:00`));
}

export default function ProjectDetails() {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadProject() {
      setIsLoading(true);
      setError("");
      setProject(null);

      try {
        const data = await getProjectById(projectId);

        if (!ignore) {
          setProject(data);
        }
      } catch (error) {
        console.error("Could not load project:", error);

        if (!ignore) {
          setError("We couldn’t load this project. Please try again.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadProject();

    return () => {
      ignore = true;
    };
  }, [projectId, retryCount]);

  if (isLoading) {
    return <LoadingState message="Loading project…" />;
  }

  if (error) {
    return (
      <ErrorState
        title="Couldn’t load project"
        message={error}
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  if (!project) {
    return (
      <EmptyState
        title="Project unavailable"
        description="This project does not exist or is not accessible to your account."
        action={<Link to="/projects">Back to projects</Link>}
      />
    );
  }

  return (
    <section className="project-details">
      <Link className="project-back-link" to="/projects">
        ← Back to projects
      </Link>

      <PageHeading
        title={project.title}
        description={
          project.client?.company ||
          project.client?.name ||
          "Project details"
        }
      />

      <div className="project-details-card">
        <dl className="project-details-list">
          <div>
            <dt>Client</dt>
            <dd>
              <Link to={`/clients/${project.client_id}`}>
                {project.client?.name || "View client"}
              </Link>
            </dd>
          </div>

          <div>
            <dt>Status</dt>
            <dd>
              <StatusBadge status={project.status} />
            </dd>
          </div>

          <div>
            <dt>Budget</dt>
            <dd>
              {moneyFormatter.format(Number(project.budget))}
            </dd>
          </div>

          <div>
            <dt>Due date</dt>
            <dd>{formatDate(project.due_date)}</dd>
          </div>

          <div className="project-details-description">
            <dt>Description</dt>
            <dd>{project.description || "No description added."}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}