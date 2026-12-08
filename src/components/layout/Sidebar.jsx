
import { FiX } from "react-icons/fi";
import { Link, NavLink } from "react-router-dom";
import { PiHouseLineBold } from "react-icons/pi";
import { SlPeople } from "react-icons/sl";
import { PiFolderThin } from "react-icons/pi";
import { FaRegFileAlt } from "react-icons/fa";
import { CiSettings } from "react-icons/ci";
export default function Sidebar({ isOpen, onClose }) {
  return (
    <aside
      id="dashboard-sidebar"
      className="sidebar"
      hidden={!isOpen}
    >
      <div className="sidebar-heading">
        <Link to="/overview" onClick={onClose}>
          SoloDesk
        </Link>

        <button
          type="button"
          className="sidebar-close"
          aria-label="Close sidebar"
          onClick={onClose}
        >
          <FiX aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Main navigation">
        <NavLink to="/overview" onClick={onClose}><PiHouseLineBold className="sidebar-icon" aria-hidden="true" />Overview</NavLink>
        <NavLink to="/clients" onClick={onClose}><SlPeople className="sidebar-icon" aria-hidden="true" />Clients</NavLink>
        <NavLink to="/projects" onClick={onClose}><PiFolderThin className="sidebar-icon" aria-hidden="true" />Projects</NavLink>
        <NavLink to="/invoices" onClick={onClose}><FaRegFileAlt className="sidebar-icon" aria-hidden="true" />Invoices</NavLink>
        <NavLink to="/settings" onClick={onClose}><CiSettings className="sidebar-icon" aria-hidden="true" />Settings</NavLink>
      </nav>
    </aside>
  );
}

