import React, { useEffect, useState } from "react";
import { auth, db } from "./firebase";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import "./MyTickets.css";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return; // wait until user is logged in

    const q = query(
      collection(db, "tickets"),
      where("userId", "==", auth.currentUser.uid),
      orderBy("createdAt", "desc")
    );

    // 🔹 Listen in real-time
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const userTickets = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTickets(userTickets);
      setLoading(false);
    });

    return () => unsubscribe(); // cleanup listener
  }, []);

  if (loading) return <p>Loading your tickets...</p>;

  return (
    <div className="mytickets-container">
      <h2>My Tickets</h2>
      {tickets.length === 0 ? (
        <p>No tickets found.</p>
      ) : (
        <table className="mytickets-table">
          <thead>
            <tr>
              <th>Issue</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(ticket => (
              <tr key={ticket.id}>
                <td>{ticket.issue}</td>
                <td>{ticket.status}</td>
                <td>{ticket.assignedTo || "Not Assigned"}</td>
                <td>{ticket.createdAt?.toDate().toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
