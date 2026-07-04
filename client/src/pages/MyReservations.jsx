import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { FiCalendar, FiClock, FiUsers, FiXCircle } from "react-icons/fi";
import { MdTableRestaurant } from "react-icons/md";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Spinner from "../components/Spinner";
import { Modal } from "bootstrap";
import API from "../api/axios";

const STATUS_CONFIG = {
  reserved: { label: "Reserved", cls: "status-reserved" },
  cancelled: { label: "Cancelled", cls: "status-cancelled" },
  completed: { label: "Completed", cls: "status-completed" },
};

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchReservations = useCallback(async () => {
    try {
      const { data } = await API.get("/res-api/reservations/my");
      setReservations(data.reservations || []);
    } catch (err) {
      toast.error("Failed to load reservations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const handleCancel = async (id) => {
  setCancellingId(id);

  try {
    await API.patch(`/res-api/reservations/${id}/cancel`);

    toast.success("Reservation cancelled successfully");

    setReservations((prev) =>
      prev.map((r) =>
        r._id === id ? { ...r, status: "cancelled" } : r
      )
    );

    // Close Bootstrap modal
    const modalEl = document.getElementById(`cancelModal-${id}`);

    if (modalEl) {
      let modal = Modal.getInstance(modalEl);

      if (!modal) {
        modal = new Modal(modalEl);
      }

      modal.hide();
    }

    // Remove leftover backdrop
    document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());

    document.body.classList.remove("modal-open");
    document.body.style.removeProperty("padding-right");
    document.body.style.removeProperty("overflow");

  } catch (err) {
    toast.error(
      err.response?.data?.message || "Failed to cancel reservation"
    );
  } finally {
    setCancellingId(null);
  }
};

 const openCancelModal = (id) => {
  const modalEl = document.getElementById(`cancelModal-${id}`);

  if (!modalEl) return;

  let modal = Modal.getInstance(modalEl);

  if (!modal) {
    modal = new Modal(modalEl);
  }

  modal.show();
};

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const active = reservations.filter((r) => r.status === "reserved");
  const past = reservations.filter((r) => r.status !== "reserved");

  return (
    <div className="min-vh-100 d-flex flex-column rr-page-bg">
      <Navbar />

      <div className="container flex-grow-1 py-5">
        {/* Header */}
        <div className="mb-5">
          <h1 className="display-6 fw-bold text-white mb-1">My Reservations</h1>
          <p className="text-secondary">Manage your upcoming and past bookings at LaMaison</p>
        </div>

        {loading ? (
          <div className="py-5">
            <Spinner text="Loading your reservations..." />
          </div>
        ) : reservations.length === 0 ? (
          <div className="empty-state text-center py-5">
            <MdTableRestaurant size={70} className="text-secondary mb-3 opacity-50" />
            <h3 className="text-white mb-2">No Reservations Yet</h3>
            <p className="text-secondary mb-4">You haven't made any reservations. Book a table to get started!</p>
            <a href="/dashboard" className="btn btn-primary-gradient px-4 py-2">
              Book a Table
            </a>
          </div>
        ) : (
          <>
            {/* Active Reservations */}
            {active.length > 0 && (
              <div className="mb-5">
                <h2 className="fs-5 fw-bold text-white mb-3 d-flex align-items-center gap-2">
                  <span className="dot-green" />
                  Upcoming ({active.length})
                </h2>
                <div className="row g-4">
                  {active.map((r) => (
                    <ReservationCard
                      key={r._id}
                      reservation={r}
                      onCancel={openCancelModal}
                      cancellingId={cancellingId}
                      formatDate={formatDate}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Past Reservations */}
            {past.length > 0 && (
              <div>
                <h2 className="fs-5 fw-bold text-white mb-3 d-flex align-items-center gap-2">
                  <span className="dot-grey" />
                  Past Reservations ({past.length})
                </h2>
                <div className="row g-4">
                  {past.map((r) => (
                    <ReservationCard
                      key={r._id}
                      reservation={r}
                      onCancel={openCancelModal}
                      cancellingId={cancellingId}
                      formatDate={formatDate}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Footer />

      {/* Cancel Confirm Modals */}
      {reservations.map((r) => (
        <div key={`modal-${r._id}`} className="modal fade" id={`cancelModal-${r._id}`} tabIndex="-1" aria-hidden="true">
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content glass-card border-0">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title text-white fw-bold">Cancel Reservation?</h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close" />
              </div>
              <div className="modal-body">
                <p className="text-secondary small">
                  Are you sure you want to cancel your reservation for{" "}
                  <strong className="text-white">Table {r.table?.tableNumber}</strong> on{" "}
                  <strong className="text-white">{formatDate(r.reservationDate)}</strong>?
                </p>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Keep it</button>
                <button
                  id={`confirm-cancel-${r._id}`}
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => handleCancel(r._id)}
                  disabled={cancellingId === r._id}
                >
                  {cancellingId === r._id ? <span className="spinner-border spinner-border-sm" /> : "Yes, Cancel"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const ReservationCard = ({ reservation: r, onCancel, cancellingId, formatDate }) => {
  const cfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.reserved;
  return (
    <div className="col-md-6 col-lg-4">
      <div className="res-card glass-card h-100">
        {/* Status badge */}
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div className="table-icon-sm">
            <MdTableRestaurant size={18} />
          </div>
          <span className={`res-status-badge ${cfg.cls}`}>{cfg.label}</span>
        </div>

        <h3 className="text-white fw-bold mb-1">Table {r.table?.tableNumber}</h3>
        <p className="text-secondary small mb-3">Capacity: up to {r.table?.capacity} guests</p>

        <div className="res-details">
          <div className="res-detail-row">
            <FiCalendar size={14} className="text-accent" />
            <span className="text-secondary small">{formatDate(r.reservationDate)}</span>
          </div>
          <div className="res-detail-row">
            <FiClock size={14} className="text-accent" />
            <span className="text-secondary small">{r.slot}</span>
          </div>
          <div className="res-detail-row">
            <FiUsers size={14} className="text-accent" />
            <span className="text-secondary small">{r.guests} {r.guests === 1 ? "guest" : "guests"}</span>
          </div>
        </div>

        {r.status === "reserved" && (
          <button
            id={`cancel-res-${r._id}`}
            className="btn btn-outline-danger btn-sm w-100 mt-3 d-flex align-items-center justify-content-center gap-1"
            onClick={() => onCancel(r._id)}
            disabled={cancellingId === r._id}
          >
            <FiXCircle size={14} />
            Cancel Reservation
          </button>
        )}
      </div>
    </div>
  );
};

export default MyReservations;
