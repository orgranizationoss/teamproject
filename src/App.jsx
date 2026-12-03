import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useState } from "react";
import "./App.css";

import Login from "./pages/Login";
import Home from "./pages/Home";
import EventPage from "./pages/EventPage";
import BookingPage from "./pages/BookingPage";
import Confirmation from "./pages/Confirmation";
import MapPage from "./pages/MapPage";
import ChatPage from "./pages/ChatPage";
import { calculateTotal } from "./utils/booking";
import AuthProvider from "./auth/AuthProvider";
import RequireAuth from "./auth/RequireAuth";

function App() {
  const [event, setEvent] = useState({
    eventName: "예약 기능 시연용 예시 공연",
    departmentName: "Campus Stage 데모",
    dateTime: "일정 미정",
    venue: "장소 미정",
    ticketPrice: 10000,
    availableTickets: 50,
  });

  const [bookingSummary, setBookingSummary] = useState(null);

  const handleBooking = (bookingData) => {
    const bookingId = Date.now();

    setEvent((currentEvent) => ({
      ...currentEvent,
      availableTickets: currentEvent.availableTickets - bookingData.tickets,
    }));

    const summary = {
      id: bookingId,
      name: bookingData.name,
      email: bookingData.email,
      department: bookingData.department,
      eventName: event.eventName,
      ticketsBooked: bookingData.tickets,
      totalAmount: calculateTotal(event.ticketPrice, bookingData.tickets),
    };

    setBookingSummary(summary);

    localStorage.setItem(`booking_${bookingId}`, JSON.stringify(summary));
  };

  return (
    <div className="app-container">
      <BrowserRouter>
        <AuthProvider>
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/event" element={<EventPage event={event} />} />
          <Route
            path="/booking"
            element={
              <RequireAuth>
                <BookingPage event={event} onBooking={handleBooking} />
              </RequireAuth>
            }
          />
          <Route
            path="/confirmation"
            element={
              <RequireAuth>
                <Confirmation bookingSummary={bookingSummary} />
              </RequireAuth>
            }
          />
          <Route path="/map" element={<MapPage />} />
          <Route path="/chatbot" element={<ChatPage event={event} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
