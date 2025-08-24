import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import { collection, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore";
import "./TicketDashboard.css";

export default function TicketDashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTickets = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "tickets"));
      const ticketsArray = querySnapshot.docs.map(docItem => ({
        id: docItem.id,
        ...docItem.data()
      }));
      setTickets(ticketsArray);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    }
    setLoading(false);
  };

  const assignTicket = async (id, technician) => {
    try {
      const ticketRef = doc(db, "tickets", id);
      await updateDoc(ticketRef, { assignedTo: technician });
      setTickets(prev =>
        prev.map(ticket =>
          ticket.id === id ? { ...ticket, assignedTo: technician } : ticket
        )
      );
    } catch (error) {
      console.error("Error assigning ticket:", error);
    }
  };

  const closeTicket = async (id, email) => {
    try {
      const ticketRef = doc(db, "tickets", id);
      await updateDoc(ticketRef, { status: "Closed" });

      // Send email notification
      await fetch("https://your-server.com/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: email,
          subject: "Your IT Ticket Has Been Closed",
          message: "Hello, your IT ticket has been resolved and marked as closed."
        })
      });

      setTickets(prev =>
        prev.map(ticket =>
          ticket.id === id ? { ...ticket, status: "Closed" } : ticket
        )
      );
    } catch (error) {
      console.error("Error closing ticket:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, "tickets", id));
      setTickets(tickets.filter(ticket => ticket.id !== id));
    } catch (error) {
      console.error("Error deleting ticket:", error);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  if (loading) return <p>Loading tickets...</p>;

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Ticket Dashboard</h2>
      {tickets.length === 0 ? (
        <p className="no-data">No tickets found.</p>
      ) : (
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Issue</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id}>
                <td>{ticket.name}</td>
                <td>{ticket.email}</td>
                <td>{ticket.issue}</td>
                <td>{ticket.status}</td>
                <td>
                  <select
                    value={ticket.assignedTo || ""}
                    onChange={(e) => assignTicket(ticket.id, e.target.value)}
                  >
                    <option value="">-- Assign Technician --</option>
                    <option value="Technician Mike">Technician Mike</option>
                    <option value="Technician Sarah">Technician Sarah</option>
                  </select>
                </td>
                <td>
                  {ticket.status !== "Closed" && (
                    <button
                      className="close-btn"
                      onClick={() => closeTicket(ticket.id, ticket.email)}
                    >
                      Close
                    </button>
                  )}
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(ticket.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
