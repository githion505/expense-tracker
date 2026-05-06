import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ExpenseEntry from "./pages/ExpenseEntry";
import GraphPage from "./pages/GraphPage";
import ExpenseList from "./pages/ExpenseList";
import ModeList from "./pages/ModeList";
import ModeEntry from "./pages/ModeEntry";
import SummaryCards from "./components/SummaryCards";

function App() {
  return (
    <Router>
      <Routes>
        {/* Layout Route */}
        <Route path="/" element={<Layout />}>
          <Route index element={<SummaryCards />} />
          <Route path="expenses" element={<ExpenseList />} />
          <Route path="expenses/new" element={<ExpenseEntry />} />
          <Route path="expenses/:date" element={<ExpenseEntry />} />
          <Route path="/mode" element={<ModeList />} />
          <Route path="/mode/new" element={<ModeEntry />} />
          <Route path="graphs" element={<GraphPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
