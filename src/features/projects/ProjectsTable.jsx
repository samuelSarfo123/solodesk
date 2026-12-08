import { Link } from "react-router-dom";

import StatusBadge from "../../components/ui/StatusBadge";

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

export default function ProjectsTable({ projects }) {
  return (
    <div className="projects-table-wrapper">
      <table className="projects-table">
        <caption className="sr-only">Your projects</caption>

        <thead>
          <tr>
            <th scope="col">Project</th>
            <th scope="col">Client</th>
            <th scope="col">Budget</th>
            <th scope="col">Status</th>
            <th scope="col">Due date</th>
          </tr>
        </thead>

        <tbody>
          {projects.map((project) => (
            <tr key={project.id}>
              <th scope="row">
                <Link to={`/projects/${project.id}`}>
                  {project.title}
                </Link>
              </th>

              <td>
                {project.client?.company ||
                  project.client?.name ||
                  "Unavailable"}
              </td>

              <td className="project-money">
                {moneyFormatter.format(Number(project.budget))}
              </td>

              <td>
                <StatusBadge status={project.status} />
              </td>

              <td>{formatDate(project.due_date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}