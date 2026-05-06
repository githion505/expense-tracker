import { Link } from "react-router-dom";

const Sidebar = () => {
  return (
    <div className="h-screen w-64 bg-gray-900 text-white fixed left-0 top-0 p-5">
      <h2 className="text-xl font-bold mb-8">Expense Tracker</h2>

      <ul className="space-y-4">
        <li>
          <Link to="/" className="hover:text-blue-400">
            Dashboard
          </Link>
        </li>
        <li>
          <Link to="/expenses" className="hover:text-blue-400 ">
            Expense
          </Link>
        </li>
        <li>
          <Link to="/mode" className="hover:text-blue-400 ">
            Mode
          </Link>
        </li>
        <li>
          <Link to="/graphs" className="hover:text-blue-400">
            Reports
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
