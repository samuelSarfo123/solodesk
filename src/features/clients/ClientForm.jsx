import { useId, useState } from "react";
import Button from "../../components/ui/Button";


export default function ClientForm({
  initialValues = {},
  onSubmit,
  onCancel,
  isPending = false,
  error = "",
}) {
  const formId = useId();

  const [values, setValues] = useState({
    name: initialValues.name ?? "",
    company: initialValues.company ?? "",
    email: initialValues.email ?? "",
    phone: initialValues.phone ?? "",
    address: initialValues.address ?? "",
    notes: initialValues.notes ?? "",
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (isPending) return;

    const name = values.name.trim();

    if (!name) {
      const input = event.currentTarget.elements.namedItem("name");
      input.setCustomValidity("Enter the client's name.");
      input.reportValidity();
      return;
    }

    onSubmit({
      name,
      company: values.company.trim() || null,
      email: values.email.trim() || null,
      phone: values.phone.trim() || null,
      address: values.address.trim() || null,
      notes: values.notes.trim() || null,
    });
  }

  return (
    <form className="client-form" onSubmit={handleSubmit}>
      <fieldset disabled={isPending}>
        <legend className="sr-only">Client details</legend>

        <div className="client-form-field">
          <label htmlFor={`${formId}-name`}>
            Client name <span>(required)</span>
          </label>

          <input
            id={`${formId}-name`}
            name="name"
            value={values.name}
            onChange={(event) => {
              event.target.setCustomValidity("");
              handleChange(event);
            }}
            autoComplete="name"
            required
          />
        </div>

        <div className="client-form-field">
          <label htmlFor={`${formId}-company`}>Company</label>

          <input
            id={`${formId}-company`}
            name="company"
            value={values.company}
            onChange={handleChange}
            autoComplete="organization"
          />
        </div>

        <div className="client-form-row">
          <div className="client-form-field">
            <label htmlFor={`${formId}-email`}>Email</label>

            <input
              id={`${formId}-email`}
              type="email"
              name="email"
              value={values.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          <div className="client-form-field">
            <label htmlFor={`${formId}-phone`}>Phone</label>

            <input
              id={`${formId}-phone`}
              type="tel"
              name="phone"
              value={values.phone}
              onChange={handleChange}
              autoComplete="tel"
            />
          </div>
        </div>

        <div className="client-form-field">
          <label htmlFor={`${formId}-address`}>Address</label>

          <textarea
            id={`${formId}-address`}
            name="address"
            value={values.address}
            onChange={handleChange}
            autoComplete="street-address"
            rows={2}
          />
        </div>

        <div className="client-form-field">
          <label htmlFor={`${formId}-notes`}>Notes</label>

          <textarea
            id={`${formId}-notes`}
            name="notes"
            value={values.notes}
            onChange={handleChange}
            rows={3}
          />
        </div>
      </fieldset>

      {error && (
        <p className="client-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="client-form-actions">
        <Button
          variant="secondary"
          disabled={isPending}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save client"}
        </Button>
      </div>
    </form>
  );
}