import { IoIosNotificationsOutline } from "react-icons/io";
import { useEffect, useRef, useState } from "react";
import { Link,  useLocation } from "react-router-dom"
import { FiMenu } from "react-icons/fi";
import UseAuth from "../../features/auth/UseAuth";
import { getInvoiceNotifications } from "../../features/auth/NotificationService";
import {
  formatDate,
  formatMoney,
} from "../../features/invoices/invoicesUtils";
export default function Header({ username = "Hector Perry", isSidebarOpen,
  onToggleSidebar, }) {
  const initials = username
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const userMenuRef = useRef(null);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const notificationRef = useRef(null);
    const { user, isLoading, signOut } = UseAuth();
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [signOutError, setSignOutError] = useState("");

    const location = useLocation();
    const userId = user?.id;

    const [notificationData, setNotificationData] = useState({
      ownerId: null,
      items: [],
      count: 0,
    });

    const [areNotificationsLoading, setAreNotificationsLoading] =
    useState(true);

  const [notificationError, setNotificationError] = useState("");

  const [notificationRefresh, setNotificationRefresh] = useState(0);

// Display only data loaded for the current account.
  const notifications =
  notificationData.ownerId === userId
    ? notificationData.items
    : [];

  const notificationCount =
  notificationData.ownerId === userId
    ? notificationData.count
    : 0;

    useEffect(() =>{
        if (!isUserMenuOpen) return;

        function handleOutsideClick(event) {
            if (!userMenuRef.current?.contains(event.target)) {
                setIsUserMenuOpen(false)
            }
        }

        function handleEscape(event) {
            if (event.key === "Escape") {
                setIsUserMenuOpen(false)
                userMenuRef.current?.querySelector("button")?.focus();

            }
        }
         document.addEventListener("pointerdown", handleOutsideClick);
         document.addEventListener("keydown", handleEscape);

            return () => {
                document.removeEventListener("pointerdown", handleOutsideClick);
                document.removeEventListener("keydown", handleEscape);
            };
    }, [isUserMenuOpen])

    useEffect(() => {
  if (!isNotificationsOpen) return;

  function handleOutsideClick(event) {
    if (!notificationRef.current?.contains(event.target)) {
      setIsNotificationsOpen(false);
    }
  }

  function handleEscape(event) {
    if (event.key === "Escape") {
      setIsNotificationsOpen(false);
      notificationRef.current?.querySelector("button")?.focus();
    }
  }

  document.addEventListener("pointerdown", handleOutsideClick);
  document.addEventListener("keydown", handleEscape);

  return () => {
    document.removeEventListener("pointerdown", handleOutsideClick);
    document.removeEventListener("keydown", handleEscape);
  };
}, [isNotificationsOpen]);

async function handleSignOut() {
  if (isSigningOut) return;

  setIsSigningOut(true);
  setSignOutError("");

  try {
    await signOut();
    setIsUserMenuOpen(false);
  } catch (error) {
    console.error("Sign-out failed:", error);
    setSignOutError("Couldn’t sign out. Please try again.");
  } finally {
    setIsSigningOut(false);
  }
}

useEffect(() => {
  let ignore = false;

  async function loadNotifications() {
    if (!userId) {
      setNotificationData({
        ownerId: null,
        items: [],
        count: 0,
      });

      setNotificationError("");
      setAreNotificationsLoading(false);
      return;
    }

    setAreNotificationsLoading(true);
    setNotificationError("");

    try {
      const data = await getInvoiceNotifications();

      if (!ignore && data.ownerId === userId) {
        setNotificationData(data);
      }
    } catch (error) {
      console.error("Could not load notifications:", error);

      if (!ignore) {
        setNotificationError(
          "We couldn’t load your notifications."
        );
      }
    } finally {
      if (!ignore) {
        setAreNotificationsLoading(false);
      }
    }
  }

  loadNotifications();

  return () => {
    ignore = true;
  };
}, [userId, location.key, notificationRefresh]);

useEffect(() => {
  function handleWindowFocus() {
    setNotificationRefresh((count) => count + 1);
  }

  window.addEventListener("focus", handleWindowFocus);

  return () => {
    window.removeEventListener("focus", handleWindowFocus);
  };
}, []);
  return (
    <header className="site-header">
        <button
            type="button"
            className="sidebar-toggle"
            aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
            aria-expanded={isSidebarOpen}
            aria-controls="dashboard-sidebar"
            onClick={onToggleSidebar}
            >
            <FiMenu className="humburger-icon" aria-hidden="true" />
            </button>
      <div className="header-right">
       <div className="notification-wrapper" ref={notificationRef}>
            <button
              type="button"
              className="notification-button"
              aria-label={
                !areNotificationsLoading &&
                !notificationError &&
                notificationCount > 0
                  ? `Notifications: ${notificationCount} overdue ${
                      notificationCount === 1 ? "invoice" : "invoices"
                    }`
                  : "Notifications"
              }
              aria-expanded={isNotificationsOpen}
              aria-controls="notification-panel"
              onClick={() => {
                if (!isNotificationsOpen) {
                  setNotificationRefresh((count) => count + 1);
                }

                setIsNotificationsOpen((open) => !open);
                setIsUserMenuOpen(false);
              }}
            >
              <IoIosNotificationsOutline
                className="notif-icon"
                aria-hidden="true"
                focusable="false"
              />

              {!areNotificationsLoading &&
                !notificationError &&
                notificationCount > 0 && (
                  <span className="notification-badge" aria-hidden="true">
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </span>
                )}
            </button>

            <section
              id="notification-panel"
              className="notification-panel"
              aria-labelledby="notification-heading"
              aria-busy={areNotificationsLoading}
              hidden={!isNotificationsOpen}
            >
              <div className="notification-panel-heading">
                <h2 id="notification-heading">Notifications</h2>
                <p>Overdue invoice reminders</p>
              </div>

              {areNotificationsLoading ? (
                <p className="notification-message" role="status">
                  Loading notifications…
                </p>
              ) : notificationError ? (
                <div className="notification-message">
                  <p role="alert">{notificationError}</p>

                  <button
                    type="button"
                    className="notification-retry"
                    onClick={() =>
                      setNotificationRefresh((count) => count + 1)
                    }
                  >
                    Try again
                  </button>
                </div>
              ) : notifications.length === 0 ? (
                <p className="notification-message">
                  You have no overdue invoice reminders.
                </p>
              ) : (
                <>
                  <ul className="notification-list">
                    {notifications.map((invoice) => (
                      <li key={invoice.id}>
                        <Link
                          className="notification-link"
                          to={`/invoices/${invoice.id}`}
                          onClick={() => setIsNotificationsOpen(false)}
                        >
                          <span className="notification-title">
                            {invoice.invoice_number} is overdue
                          </span>

                          <span className="notification-client">
                            {invoice.bill_to_name}
                          </span>

                          <span className="notification-detail">
                            {formatMoney(invoice.balance_due)} outstanding
                          </span>

                          <span className="notification-date">
                            Due {formatDate(invoice.due_date)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <div className="notification-panel-footer">
                    {notificationCount > notifications.length && (
                      <p>
                        Showing {notifications.length} of {notificationCount}{" "}
                        overdue invoices.
                      </p>
                    )}

                    <Link
                      to="/invoices"
                      onClick={() => setIsNotificationsOpen(false)}
                    >
                      View all invoices
                    </Link>
                  </div>
                </>
              )}
            </section>
          </div>


           <span className="header-avatar" aria-hidden="true">
            {initials}
          </span>

        <div className="user-menu" ref={userMenuRef}>
            <button
                type="button"
                className="header-user"
                aria-label={`Account options for ${username}`}
                aria-expanded={isUserMenuOpen}
                aria-controls="user-dropdown"
                onClick={() => setIsUserMenuOpen((open) => !open)}
            >
                <span className="header-username">{username}</span>

                <span aria-hidden="true">
                {isUserMenuOpen ? "▴" : "▾"}
                </span>
            </button>

            <div
            id="user-dropdown"
            className="user-dropdown"
            hidden={!isUserMenuOpen}
          >
            {isLoading ? (
              <p>Checking account…</p>
            ) : user ? (
              <>
          <Link
            to="/settings"
            onClick={() => setIsUserMenuOpen(false)}
          >
            Settings
          </Link>

      <button
        type="button"
        onClick={handleSignOut}
        disabled={isSigningOut}
      >
        {isSigningOut ? "Signing out…" : "Sign out"}
      </button>

      {signOutError && (
        <p className="header-signout-error" role="alert">
          {signOutError}
        </p>
      )}
    </>
          ) : (
            <>
              <Link
                to="/sign-in"
                onClick={() => setIsUserMenuOpen(false)}
              >
                Sign in
              </Link>

              <Link
                to="/register"
                onClick={() => setIsUserMenuOpen(false)}
              >
                Create account
              </Link>
            </>
          )}
        </div>
        </div>
      </div>
    </header>
  );
}