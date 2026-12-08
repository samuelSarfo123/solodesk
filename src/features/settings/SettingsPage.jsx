import { useEffect, useRef, useState } from "react";

import ErrorState from "../../components/ui/ErrorState";
import LoadingState from "../../components/ui/LoadingState";
import PageHeading from "../../components/ui/PageHeading";

import BusinessProfileForm from "./BusinessProfileForm";

import {
  getBusinessProfile,
  updateBusinessProfile,
} from "./settingsService";

import "./settings.css";

export default function SettingsPage() {
  const [profile, setProfile] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const savingRef = useRef(false);

  useEffect(() => {
    let ignore = false;

    async function loadProfile() {
      setIsLoading(true);
      setLoadError("");

      try {
        const data = await getBusinessProfile();

        if (!ignore) {
          setProfile(data);
        }
      } catch (error) {
        console.error("Could not load business profile:", error);

        if (!ignore) {
          setLoadError(
            "We couldn’t load your business profile. Please try again."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  function handleEdit() {
    setSaveError("");
    setSuccessMessage("");
  }

  async function handleSaveProfile(values) {
    if (savingRef.current) return null;

    savingRef.current = true;
    setIsSaving(true);
    setSaveError("");
    setSuccessMessage("");

    try {
      const savedProfile = await updateBusinessProfile(values);

      setProfile(savedProfile);
      setSuccessMessage("Your business profile has been saved.");

      return savedProfile;
    } catch (error) {
      console.error("Could not save business profile:", error);

      setSaveError(
        "We couldn’t save your changes. Please try again."
      );

      return null;
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }

  return (
    <section className="settings-page" aria-label="Settings">
      <PageHeading
        title="Settings"
        description="Manage the business information used for your billing."
      />

      {isLoading ? (
        <LoadingState message="Loading settings…" />
      ) : loadError ? (
        <ErrorState
          title="Couldn’t load settings"
          message={loadError}
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      ) : !profile ? (
        <ErrorState
          title="Business profile unavailable"
          message="Your account’s business profile could not be found. Check that the profile setup has been completed."
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      ) : (
        <div className="settings-panel">
          <div className="settings-panel-heading">
           <h2>Business profile</h2>

    <p>
      Your business name and address are copied into
      invoices when you save a draft.
    </p>
  </div>

  <section className="settings-profile-summary">
    <h3>Saved business profile</h3>

    <dl>
      <div>
        <dt>Business name</dt>
        <dd>{profile.business_name}</dd>
      </div>

      <div>
        <dt>Email</dt>
        <dd>{profile.contact_email || "Not provided"}</dd>
      </div>

      <div>
        <dt>Phone</dt>
        <dd>{profile.phone || "Not provided"}</dd>
      </div>

      <div>
        <dt>Address</dt>
        <dd>{profile.address || "Not provided"}</dd>
      </div>
    </dl>
  </section>

  <BusinessProfileForm
    key={profile.id}
    profile={profile}
    onSubmit={handleSaveProfile}
    onEdit={handleEdit}
    isPending={isSaving}
    error={saveError}
    successMessage={successMessage}
  />
</div> 
      )}
    </section>
  );
}