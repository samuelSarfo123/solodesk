import { useId, useState } from "react";

import Button from "../../components/ui/Button";

function getFormValues(profile) {
  return {
    business_name: profile.business_name ?? "",
    contact_email: profile.contact_email ?? "",
    phone: profile.phone ?? "",
    address: profile.address ?? "",
  };
}

export default function BusinessProfileForm({
  profile,
  onSubmit,
  onEdit,
  isPending = false,
  error = "",
  successMessage = "",
}) {
  const formId = useId();

  const [values, setValues] = useState(() =>
    getFormValues(profile)
  );

  const savedValues = getFormValues(profile);

  const hasChanges = Object.keys(savedValues).some(
    (field) => values[field] !== savedValues[field]
  );

  function handleChange(event) {
    const { name, value } = event.target;

    onEdit();

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleReset() {
    setValues(getFormValues(profile));
    onEdit();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isPending || !hasChanges) return;

    const nameInput =
      event.currentTarget.elements.namedItem("business_name");

    if (!values.business_name.trim()) {
      nameInput.setCustomValidity("Enter your business name.");
      nameInput.reportValidity();
      return;
    }

    const savedProfile = await onSubmit(values);

    if (savedProfile) {
      setValues(getFormValues(savedProfile));
    }
  }

  return (

    <form
      className="business-profile-form"
      onSubmit={handleSubmit}
      aria-busy={isPending}
    >
      <fieldset disabled={isPending}>
        <legend className="sr-only">
          Business profile information
        </legend>

        <div className="settings-field">
          <label htmlFor={`${formId}-business-name`}>
            Business name <span>(required)</span>
          </label>

          <input
            id={`${formId}-business-name`}
            name="business_name"
            value={values.business_name}
            onChange={(event) => {
              event.target.setCustomValidity("");
              handleChange(event);
            }}
            autoComplete="organization"
            required
          />
        </div>

        <div className="settings-form-row">
          <div className="settings-field">
            <label htmlFor={`${formId}-email`}>
              Business email
            </label>

            <input
              id={`${formId}-email`}
              type="email"
              name="contact_email"
              value={values.contact_email}
              onChange={handleChange}
              autoComplete="email"
              aria-describedby={`${formId}-email-help`}
            />

            <p
              id={`${formId}-email-help`}
              className="settings-help"
            >
              Your business contact email. Changing it does not
              change your sign-in email.
            </p>
          </div>

          <div className="settings-field">
            <label htmlFor={`${formId}-phone`}>
              Business phone
            </label>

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

        <div className="settings-field">
          <label htmlFor={`${formId}-address`}>
            Business address
          </label>

          <textarea
            id={`${formId}-address`}
            name="address"
            value={values.address}
            onChange={handleChange}
            autoComplete="street-address"
            rows={3}
          />
        </div>

        <div className="settings-field">
          <label htmlFor={`${formId}-currency`}>
            Currency
          </label>

          <input
            id={`${formId}-currency`}
            value="KWD — Kuwaiti dinar"
            readOnly
            aria-describedby={`${formId}-currency-help`}
          />

          <p
            id={`${formId}-currency-help`}
            className="settings-help"
          >
            Your current billing setup uses KWD with three
            decimal places.
          </p>
        </div>
      </fieldset>

      {error && (
        <p className="settings-error" role="alert">
          {error}
        </p>
      )}

      {successMessage && (
        <p className="settings-success" role="status">
          {successMessage}
        </p>
      )}

      <div className="settings-form-actions">
        <Button
          variant="secondary"
          onClick={handleReset}
          disabled={isPending || !hasChanges}
        >
          Discard changes
        </Button>

        <Button
          type="submit"
          disabled={isPending || !hasChanges}
        >
          {isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}