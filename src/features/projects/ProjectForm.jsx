import { useId, useState } from "react";

import Button from "../../components/ui/Button";

export default function ProjectForm({
  clients,
  onSubmit,
  onCancel,
  isPending = false,
  error = "",
}) {
  const formId = useId();

  const [values, setValues] = useState({
    title: "",
    client_id: "",
    description: "",
    budget: "",
    status: "planned",
    due_date: "",
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isPending) return;

    const titleInput = event.currentTarget.elements.namedItem("title");

    if (!values.title.trim()) {
      titleInput.setCustomValidity("Enter a project title.");
      titleInput.reportValidity();
      return;
    }

    await onSubmit(values);
  }

  return (
    <form className="project-form" onSubmit={handleSubmit}>
      <fieldset disabled={isPending}>
        <legend className="sr-only">Project details</legend>

        <div className="project-form-field">
          <label htmlFor={`${formId}-title`}>
            Project title <span>(required)</span>
          </label>

          <input
            id={`${formId}-title`}
            name="title"
            value={values.title}
            onChange={(event) => {
              event.target.setCustomValidity("");
              handleChange(event);
            }}
            required
          />
        </div>

        <div className="project-form-field">
          <label htmlFor={`${formId}-client`}>
            Client <span>(required)</span>
          </label>

          <select
            id={`${formId}-client`}
            name="client_id"
            value={values.client_id}
            onChange={handleChange}
            required
          >
            <option value="">Choose a client</option>

            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
                {client.company ? ` — ${client.company}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="project-form-field">
          <label htmlFor={`${formId}-description`}>Description</label>

          <textarea
            id={`${formId}-description`}
            name="description"
            value={values.description}
            onChange={handleChange}
            rows={4}
          />
        </div>

        <div className="project-form-row">
          <div className="project-form-field">
            <label htmlFor={`${formId}-budget`}>
              Budget (KWD) <span>(required)</span>
            </label>

            <input
              id={`${formId}-budget`}
              type="number"
              name="budget"
              value={values.budget}
              onChange={handleChange}
              min="0"
              max="999999999.999"
              step="0.001"
              required
            />
          </div>

          <div className="project-form-field">
            <label htmlFor={`${formId}-status`}>Status</label>

            <select
              id={`${formId}-status`}
              name="status"
              value={values.status}
              onChange={handleChange}
            >
              <option value="planned">Planned</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="project-form-field">
          <label htmlFor={`${formId}-due-date`}>Due date</label>

          <input
            id={`${formId}-due-date`}
            type="date"
            name="due_date"
            value={values.due_date}
            onChange={handleChange}
          />
        </div>
      </fieldset>

      {error && (
        <p className="project-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="project-form-actions">
        <Button
          variant="secondary"
          disabled={isPending}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save project"}
        </Button>
      </div>
    </form>
  );
}