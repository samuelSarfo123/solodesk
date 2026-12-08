import { Link } from "react-router-dom";


export default function ClientsTable({ clients }) {
  return (
    <div className="clients-table-wrapper">
      <table className="clients-table">
        <caption className="sr-only">
          Your active clients
        </caption>

        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Company</th>
            <th scope="col">Email</th>
            <th scope="col">Phone</th>
          </tr>
        </thead>

        <tbody>
          {clients.map((client) => (
            <tr key={client.id}>
              <th scope="row">
                <Link to={`/clients/${client.id}`}>
                  {client.name}
                </Link>
              </th>

              <td>{client.company || "—"}</td>
              <td>{client.email || "—"}</td>
              <td>{client.phone || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}