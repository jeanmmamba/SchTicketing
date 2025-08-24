import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import { collection, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore";
import emailjs from "emailjs-com";
import "./TicketDashboard.css";

export default function TicketDashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);
  const [currentTicket, setCurrentTicket] = useState(null);
  const [customMessage, setCustomMessage] = useState("");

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

  const sendClosingEmail = async (ticket) => {
    try {
      // Update ticket status
      const ticketRef = doc(db, "tickets", ticket.id);
      await updateDoc(ticketRef, { status: "Closed" });

      // Send custom email via EmailJS
      await emailjs.send(
        "YOUR_SERVICE_ID", // Replace with EmailJS Service ID
        "YOUR_TEMPLATE_ID", // Replace with EmailJS Template ID
        {
          to_name: ticket.name,
          to_email: ticket.email,
          message: customMessage || "Hello, your IT ticket has been resolved and marked as closed."
        },
        "YOUR_PUBLIC_KEY" // Replace with EmailJS Public Key
      );

      setTickets(prev =>
        prev.map(t =>
          t.id === ticket.id ? { ...t, status: "Closed" } : t
        )
      );

      setShowPopup(false);
      setCustomMessage("");
      alert("Ticket closed and email sent!");
    } catch (error) {
      console.error("Error sending closing email:", error);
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
                      onClick={() => {
                        setCurrentTicket(ticket);
                        setShowPopup(true);
                      }}
                    >
                      Close & Email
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

      {/* Popup for custom message */}
      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-box">
            <h3>Send Closing Email</h3>
            <textarea
              placeholder="Write your closing note here..."
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
            ></textarea>
            <div className="popup-actions">
              <button onClick={() => sendClosingEmail(currentTicket)} className="close-btn">Send & Close</button>
              <button onClick={() => setShowPopup(false)} className="delete-btn">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
