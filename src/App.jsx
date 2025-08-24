import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"; // ✅ Import Route
import TicketDashboard from "./TicketDashboard";
import MyTickets from "./MyTickets";
import ITTicketForm from "./ITTicketForm";
import Login from "./Login";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<TicketDashboard />} />
        <Route path="/my-tickets" element={<MyTickets />} />
        <Route path="/submit-ticket" element={<ITTicketForm />} />
      </Routes>
    </Router>
  );
}

export default App;
