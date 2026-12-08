import { useEffect, useState } from "react";
import {
  FiBriefcase,
  FiCreditCard,
  FiAlertCircle,
  FiDollarSign,
} from "react-icons/fi";

import PageHeading from "../../components/ui/PageHeading";
import LoadingState from "../../components/ui/LoadingState";
import ErrorState from "../../components/ui/ErrorState";

import SummaryCard from "./SummaryCard";
import RecentProjects from "./RecentProjects";
import OutstandingInvoices from "./OutstandingInvoices";
import { getDashboardData } from "./dashboardService";

import "./dashboard.css";

const moneyFormatter = new Intl.NumberFormat("en-KW", {
  style: "currency",
  currency: "KWD",
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

function formatMoney(value) {
  return moneyFormatter.format(Number(value));
}

export default function OverviewPage() {
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      setIsLoading(true);
      setError("");

      try {
        const data = await getDashboardData();

        if (!ignore) {
          setDashboard(data);
        }
      } catch (err) {
        console.error("Could not load dashboard:", err);

        if (!ignore) {
          setError(
            "We couldn’t load your overview. Make sure you are signed in and try again."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  return (
    <section className="overview-page" aria-label="Overview">
      <PageHeading
        title="Overview"
        description="Keep track of your projects, invoices and payments."
      />

      {isLoading ? (
        <LoadingState message="Loading overview…" />
      ) : error ? (
        <ErrorState
          title="Couldn’t load overview"
          message={error}
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      ) : dashboard ? (
        <>
          <div className="dashboard-summary">
            <SummaryCard
              title="Payments this month"
              value={formatMoney(dashboard.monthlyPayments)}
              description="Payments recorded this calendar month"
              icon={<FiDollarSign />}
            />

            <SummaryCard
              title="Active projects"
              value={dashboard.activeProjects}
              description="Projects currently in progress"
              icon={<FiBriefcase />}
            />

            <SummaryCard
              title="Outstanding balance"
              value={formatMoney(dashboard.outstandingBalance)}
              description="Remaining balance on issued invoices"
              icon={<FiCreditCard />}
            />

            <SummaryCard
              title="Overdue invoices"
              value={dashboard.overdueCount}
              description="Unpaid invoices past their due date"
              icon={<FiAlertCircle />}
            />
          </div>

          <div className="dashboard-sections">
            <RecentProjects projects={dashboard.recentProjects} />

            <OutstandingInvoices
              invoices={dashboard.outstandingInvoices}
              formatMoney={formatMoney}
            />
          </div>
        </>
      ) : null}
    </section>
  );
}