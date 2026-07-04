import { useState } from "react";
import { toast } from "react-toastify";
import { FiCalendar, FiUsers, FiSearch, FiCheck } from "react-icons/fi";
import { MdTableRestaurant, MdRestaurant } from "react-icons/md";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Spinner from "../components/Spinner";
import { Modal } from "bootstrap";
import API from "../api/axios";

const CustomerDashboard = () => {
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(1);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Booking state
  const [selected, setSelected] = useState(null); // { tableId, tableNumber, capacity, slot }
  const [booking, setBooking] = useState(false);

  const today = new Date().toISOString().split("T")[0];
  const maxBookingDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split("T")[0];
  })();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!date) return toast.error("Please select a date");
    if (guests < 1) return toast.error("Guests must be at least 1");

    setLoading(true);
    setTables([]);
    setSelected(null);
    try {
      const { data } = await API.get(`/table-api/tables/availability?date=${date}&guests=${guests}`);
      setTables(data.tables || []);
      setSearched(true);
      if ((data.tables || []).length === 0) {
        toast.info("No tables available for this party size on the selected date.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch availability");
    } finally {
      setLoading(false);
    }
  };

  const handleSlotClick = (table, slot) => {
    if (!slot.available) return;
    setSelected({
      tableId: table.tableId,
      tableNumber: table.tableNumber,
      capacity: table.capacity,
      slot: slot.slot,
    });
  };

  const handleReserve = async () => {
    if (!selected) return;
    setBooking(true);
    try {
      await API.post("/res-api/table/reserve", {
        tableId: selected.tableId,
        guests: Number(guests),
        slot: selected.slot,
        date,
      });
      toast.success("🎉 Table reserved successfully!");
      setSelected(null);
      // Refresh availability
      const { data } = await API.get(`/table-api/tables/availability?date=${date}&guests=${guests}`);
      setTables(data.tables || []);
      // Close modal
     const modalEl = document.getElementById("reserveModal");

if (modalEl) {
  const modal = Modal.getInstance(modalEl);

  if (modal) {
    modal.hide();
  }
}
    } catch (err) {
      toast.error(err.response?.data?.message || "Reservation failed. Please try again.");
    } finally {
      setBooking(false);
    }
  };

const openModal = () => {
  const modalEl = document.getElementById("reserveModal");

  if (!modalEl) return;

  let modal = Modal.getInstance(modalEl);

  if (!modal) {
    modal = new Modal(modalEl);
  }

  modal.show();
};

  return (
    <div className="min-vh-100 d-flex flex-column rr-page-bg">
      <Navbar />

      {/* ── Hero ──────────────────────────────────── */}
      <section className="hero-section position-relative overflow-hidden">
        <div className="hero-overlay" />
        <div className="container position-relative z-1 py-5">
          <div className="row align-items-center min-vh-50">
            <div className="col-lg-7">
              <div className="badge bg-accent-subtle text-accent mb-3 px-3 py-2 rounded-pill">
                🍽️ Premium Fine Dining
              </div>
              <h1 className="display-4 fw-bold text-white lh-sm mb-3">
                Reserve Your
                <span className="text-gradient d-block">Perfect Table</span>
              </h1>
              <p className="lead text-secondary mb-4" style={{ maxWidth: 480 }}>
                Experience exceptional cuisine in an atmosphere of elegance. Book your table at LaMaison for an unforgettable evening.
              </p>
              <div className="d-flex gap-3 align-items-center">
                <div className="stat-pill">
                  <span className="text-accent fw-bold">24</span>
                  <span className="text-secondary ms-1 small">Tables</span>
                </div>
                <div className="stat-pill">
                  <span className="text-accent fw-bold">6</span>
                  <span className="text-secondary ms-1 small">Time Slots</span>
                </div>
                <div className="stat-pill">
                  <span className="text-accent fw-bold">10AM–10PM</span>
                  <span className="text-secondary ms-1 small">Open</span>
                </div>
              </div>
            </div>
            <div className="col-lg-5 d-none d-lg-flex justify-content-center">
              <div className="hero-icon-ring">
                <MdRestaurant size={80} className="text-accent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Search / Availability Form ─────────────── */}
      <section className="container my-n4 position-relative z-2">
        <div className="search-card glass-card p-4">
          <h2 className="fs-5 fw-bold text-white mb-3 d-flex align-items-center gap-2">
            <FiSearch className="text-accent" />
            Check Availability
          </h2>
          <form onSubmit={handleSearch}>
            <div className="row g-3 align-items-end">
              <div className="col-md-5">
                <label htmlFor="res-date" className="form-label text-secondary small fw-semibold">RESERVATION DATE</label>
                <div className="input-group input-group-glass">
                  <span className="input-group-text"><FiCalendar size={15} /></span>
                  <input
                    id="res-date"
                    type="date"
                    className="form-control"
                    value={date}
                    min={today}
                    max={maxBookingDate}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="col-md-4">
                <label htmlFor="res-guests" className="form-label text-secondary small fw-semibold">NUMBER OF GUESTS</label>
                <div className="input-group input-group-glass">
                  <span className="input-group-text"><FiUsers size={15} /></span>
                  <input
                    id="res-guests"
                    type="number"
                    className="form-control"
                    value={guests}
                    min={1}
                    max={16}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    required
                  />
                </div>
              </div>
              <div className="col-md-3">
                <button
                  id="check-availability-btn"
                  type="submit"
                  className="btn btn-primary-gradient w-100 py-2 fw-semibold"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm" />
                  ) : (
                    "Check Availability"
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* ── Table Cards ───────────────────────────── */}
      <section className="container mt-5 mb-5 flex-grow-1">
        {loading && (
          <div className="py-5">
            <Spinner text="Finding available tables..." />
          </div>
        )}

        {!loading && searched && tables.length === 0 && (
          <div className="empty-state text-center py-5">
            <MdTableRestaurant size={60} className="text-secondary mb-3" />
            <h3 className="text-white">No Tables Available</h3>
            <p className="text-secondary">Try a different date or reduce your party size.</p>
          </div>
        )}

        {!loading && tables.length > 0 && (
          <>
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h2 className="fs-5 fw-bold text-white mb-0">
                Available Tables
                <span className="ms-2 badge bg-accent-subtle text-accent">{tables.length} tables</span>
              </h2>
              <p className="text-secondary small mb-0">
                Click a <span className="text-success fw-semibold">green slot</span> to select
              </p>
            </div>

            <div className="row g-4">
              {tables.map((table) => {
                const isSelectedTable = selected?.tableId === table.tableId;
                return (
                  <div key={table.tableId} className="col-md-6 col-lg-4">
                    <div className={`table-card glass-card h-100 ${isSelectedTable ? "table-card--selected" : ""}`}>
                      {/* Card Header */}
                      <div className="table-card-header d-flex align-items-center justify-content-between mb-3">
                        <div className="d-flex align-items-center gap-2">
                          <div className="table-icon">
                            <MdTableRestaurant size={20} />
                          </div>
                          <div>
                            <div className="text-white fw-bold">Table {table.tableNumber}</div>
                            <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
                              <FiUsers size={11} className="me-1" />
                              Up to {table.capacity} guests
                            </div>
                          </div>
                        </div>
                        <div className={`capacity-badge capacity-badge--${table.capacity <= 4 ? "sm" : table.capacity <= 8 ? "md" : "lg"}`}>
                          {table.capacity}
                        </div>
                      </div>

                      {/* Slots */}
                      <div className="slots-grid">
                        {table.slots.map((s) => {
                          const isThisSelected = isSelectedTable && selected?.slot === s.slot && s.available;
                          return (
                            <button
                              key={s.slot}
                              type="button"
                              id={`slot-${table.tableNumber}-${s.slot.replace(/\s/g, "")}`}
                              className={`slot-btn ${s.available ? "slot-btn--available" : "slot-btn--taken"} ${isThisSelected ? "slot-btn--active" : ""}`}
                              disabled={!s.available}
                              onClick={() => handleSlotClick(table, s)}
                              title={s.available ? `Book ${s.slot}` : "Already reserved"}
                            >
                              {isThisSelected && <FiCheck size={12} className="me-1" />}
                              {s.slot}
                            </button>
                          );
                        })}
                      </div>

                      {/* Reserve CTA */}
                      {isSelectedTable && (
                  <button
  type="button"
  className="btn btn-primary-gradient w-100 mt-3"
  onClick={openModal}
>
  Reserve This Slot
</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      <Footer />

      {/* ── Confirmation Modal ────────────────────── */}
      <div className="modal fade" id="reserveModal" tabIndex="-1" aria-labelledby="reserveModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content glass-card border-0">
            <div className="modal-header border-0 pb-0">
              <h5 className="modal-title text-white fw-bold" id="reserveModalLabel">
                🍽️ Confirm Reservation
              </h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close" />
            </div>
            <div className="modal-body">
              {selected && (
                <div className="reservation-summary">
                  <div className="summary-row">
                    <span className="text-secondary">Table</span>
                    <span className="text-white fw-semibold">Table {selected.tableNumber}</span>
                  </div>
                  <div className="summary-row">
                    <span className="text-secondary">Capacity</span>
                    <span className="text-white fw-semibold">Up to {selected.capacity} guests</span>
                  </div>
                  <div className="summary-row">
                    <span className="text-secondary">Date</span>
                    <span className="text-white fw-semibold">
                      {new Date(date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                    </span>
                  </div>
                  <div className="summary-row">
                    <span className="text-secondary">Time Slot</span>
                    <span className="text-accent fw-bold">{selected.slot}</span>
                  </div>
                  <div className="summary-row">
                    <span className="text-secondary">Guests</span>
                    <span className="text-white fw-semibold">{guests} {guests === 1 ? "person" : "people"}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer border-0 pt-0">
              <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal">
                Cancel
              </button>
              <button
                id="confirm-reserve-btn"
                type="button"
                className="btn btn-primary-gradient fw-semibold px-4"
                onClick={handleReserve}
                disabled={booking}
              >
                {booking ? (
                  <span className="d-flex align-items-center gap-2">
                    <span className="spinner-border spinner-border-sm" />
                    Booking...
                  </span>
                ) : (
                  "Confirm Reservation"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
