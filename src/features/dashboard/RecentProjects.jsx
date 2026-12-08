import EmptyState from "../../components/ui/EmptyState";
import StatusBadge from "../../components/ui/StatusBadge";

export default function RecentProjects({ projects }) {
  return (
    <section
      className="dashboard-panel"
      aria-labelledby="recent-projects-title"
    >
      <div className="dashboard-panel-heading">
        <h2 id="recent-projects-title">Recent projects</h2>
        <p>Your five most recently created projects</p>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Your projects will appear here after you create them."
        />
      ) : (
        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <caption className="sr-only">
              Recently created projects
            </caption>

            <thead>
              <tr>
                <th scope="col">Project</th>
                <th scope="col">Client</th>
                <th scope="col">Status</th>
              </tr>
            </thead>

            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <th scope="row">{project.title}</th>
                  <td>
                    {project.client?.company ||
                      project.client?.name ||
                      "Not available"}
                  </td>
                  <td>
                    <StatusBadge status={project.status} />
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