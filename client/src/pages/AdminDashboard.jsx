import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import {
  FiCalendar, FiSearch, FiEdit2, FiTrash2, FiPlus, FiX,
  FiUsers, FiCheckCircle, FiXCircle, FiRefreshCw
} from "react-icons/fi";
import {
  MdTableRestaurant, MdPeople, MdEventAvailable, MdEventBusy, MdTrendingUp
} from "react-icons/md";
import { Modal } from "bootstrap";
import Navbar from "../components/Navbar";
import Spinner from "../components/Spinner";
import API from "../api/axios";

const STATUS_OPTS = ["reserved", "cancelled", "completed"];
const STATUS_CONFIG = {
  reserved: { label: "Reserved", cls: "status-reserved" },
  cancelled: { label: "Cancelled", cls: "status-cancelled" },
  completed: { label: "Completed", cls: "status-completed" },
};

// ─────────────────────────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("reservations");

  // Stats
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Reservations
  const [reservations, setReservations] = useState([]);
  const [resLoading, setResLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Tables
  const [tables, setTables] = useState([]);
  const [tablesLoading, setTablesLoading] = useState(true);
  const [tableForm, setTableForm] = useState({ tableNumber: "", capacity: "" });
  const [editingTable, setEditingTable] = useState(null);
  const [tableFormLoading, setTableFormLoading] = useState(false);

  // Modals state
  const [deletingTableId, setDeletingTableId] = useState(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  // ── Fetch Functions ──────────────────────────────────────
  const fetchStats = useCallback(async () => {
    try {
      const { data } = await API.get("/res-api/reservations/stats");
      setStats(data.stats);
    } catch {
      toast.error("Failed to load stats");
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchReservations = useCallback(async () => {
    setResLoading(true);
    try {
      const params = dateFilter ? `?date=${dateFilter}` : "";
      const { data } = await API.get(`/res-api/reservations${params}`);
      setReservations(data.reservations || []);
    } catch {
      toast.error("Failed to load reservations");
    } finally {
      setResLoading(false);
    }
  }, [dateFilter]);

  const fetchTables = useCallback(async () => {
    setTablesLoading(true);
    try {
      const { data } = await API.get("/table-api/tables");
      setTables(data.tables || []);
    } catch {
      toast.error("Failed to load tables");
    } finally {
      setTablesLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { fetchReservations(); }, [fetchReservations]);
  useEffect(() => { if (activeTab === "tables") fetchTables(); }, [activeTab, fetchTables]);

  // ── Reservation Actions ──────────────────────────────────
  const updateStatus = async (id, status) => {
    setStatusUpdatingId(id);
    try {
      await API.patch(`/res-api/reservations/${id}/status`, { status });
      toast.success(`Reservation marked as ${status}`);
      setReservations((prev) => prev.map((r) => r._id === id ? { ...r, status } : r));
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // ── Table Actions ────────────────────────────────────────
  const openAddModal = () => {
    setEditingTable(null);
    setTableForm({ tableNumber: "", capacity: "" });
    showModal("tableFormModal");
  };

  const openEditModal = (table) => {
    setEditingTable(table);
    setTableForm({ tableNumber: table.tableNumber, capacity: table.capacity });
    showModal("tableFormModal");
  };

  const handleTableFormSubmit = async (e) => {
    e.preventDefault();
    if (!tableForm.tableNumber || !tableForm.capacity) return toast.error("All fields required");
    setTableFormLoading(true);
    try {
      if (editingTable) {
        await API.put(`/table-api/tables/${editingTable._id}`, tableForm);
        toast.success("Table updated successfully");
      } else {
        await API.post("/table-api/tables", tableForm);
        toast.success("Table added successfully");
      }
      hideModal("tableFormModal");
      fetchTables();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    } finally {
      setTableFormLoading(false);
    }
  };

  const confirmDeleteTable = (id) => {
    setDeletingTableId(id);
    showModal("deleteTableModal");
  };

  const handleDeleteTable = async () => {
    try {
      await API.delete(`/table-api/tables/${deletingTableId}`);
      toast.success("Table deleted");
      hideModal("deleteTableModal");
      fetchTables();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    } finally {
      setDeletingTableId(null);
    }
  };

  // ── Bootstrap Modal Helpers ──────────────────────────────
  const showModal = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    let modal = Modal.getInstance(el);
    if (!modal) modal = new Modal(el);
    modal.show();
  };
  const hideModal = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const modal = Modal.getInstance(el);
    if (modal) modal.hide();
  };

  // ── Filter Reservations ──────────────────────────────────
  const filteredRes = reservations.filter((r) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.user?.username?.toLowerCase().includes(q) ||
      r.table?.tableNumber?.toString().includes(q) ||
      r.slot?.toLowerCase().includes(q) ||
      r.status?.toLowerCase().includes(q)
    );
  });

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="min-vh-100 d-flex flex-column rr-page-bg">
      <Navbar />

      <div className="container py-5 flex-grow-1">
        {/* Page Header */}
        <div className="d-flex align-items-center justify-content-between mb-5">
          <div>
            <h1 className="display-6 fw-bold text-white mb-1">Admin Dashboard</h1>
            <p className="text-secondary">Manage reservations and restaurant tables</p>
          </div>
          <button
            id="refresh-stats-btn"
            className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
            onClick={() => { fetchStats(); fetchReservations(); }}
          >
            <FiRefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* ── Stats Cards ──────────────────────────── */}
        <div className="row g-4 mb-5">
          <StatCard
            loading={statsLoading}
            icon={<MdTrendingUp size={28} />}
            label="Active Reservations"
            value={stats?.totalActiveReservations}
            color="accent"
          />
          <StatCard
            loading={statsLoading}
            icon={<FiCalendar size={28} />}
            label="Today's Bookings"
            value={stats?.todayReservations}
            color="blue"
          />
          <StatCard
            loading={statsLoading}
            icon={<MdEventAvailable size={28} />}
            label="Available Tables Today"
            value={stats?.availableTablesToday}
            color="green"
          />
          <StatCard
            loading={statsLoading}
            icon={<MdEventBusy size={28} />}
            label="Reserved Tables Today"
            value={stats?.reservedTablesToday}
            color="red"
          />
        </div>

        {/* ── Tabs ─────────────────────────────────── */}
        <div className="admin-tabs mb-4">
          <button
            id="tab-reservations"
            className={`admin-tab-btn ${activeTab === "reservations" ? "active" : ""}`}
            onClick={() => setActiveTab("reservations")}
          >
            <FiCalendar size={16} className="me-2" />
            Reservations
          </button>
          <button
            id="tab-tables"
            className={`admin-tab-btn ${activeTab === "tables" ? "active" : ""}`}
            onClick={() => setActiveTab("tables")}
          >
            <MdTableRestaurant size={16} className="me-2" />
            Tables
          </button>
        </div>

        {/* ── Reservations Tab ─────────────────────── */}
        {activeTab === "reservations" && (
          <div className="glass-card p-4">
            {/* Filters */}
            <div className="d-flex flex-wrap gap-3 mb-4 align-items-end">
              <div className="flex-grow-1" style={{ minWidth: 200 }}>
                <label className="form-label text-secondary small fw-semibold">SEARCH</label>
                <div className="input-group input-group-glass">
                  <span className="input-group-text"><FiSearch size={14} /></span>
                  <input
                    id="res-search"
                    type="text"
                    className="form-control"
                    placeholder="Search by guest, table, slot..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button className="input-group-text toggle-pass" onClick={() => setSearchQuery("")} aria-label="Clear search">
                      <FiX size={14} />
                    </button>
                  )}
                </div>
              </div>
              <div>
                <label className="form-label text-secondary small fw-semibold">FILTER BY DATE</label>
                <div className="input-group input-group-glass">
                  <span className="input-group-text"><FiCalendar size={14} /></span>
                  <input
                    id="date-filter"
                    type="date"
                    className="form-control"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                  />
                  {dateFilter && (
                    <button className="input-group-text toggle-pass" onClick={() => setDateFilter("")} aria-label="Clear date filter">
                      <FiX size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {resLoading ? (
              <div className="py-4"><Spinner text="Loading reservations..." /></div>
            ) : filteredRes.length === 0 ? (
              <div className="empty-state text-center py-4">
                <FiCalendar size={40} className="text-secondary mb-2 opacity-50" />
                <p className="text-secondary">No reservations found</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="admin-table w-100">
                  <thead>
                    <tr>
                      <th>Guest</th>
                      <th>Table</th>
                      <th>Date</th>
                      <th>Slot</th>
                      <th>Guests</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRes.map((r) => (
                      <tr key={r._id}>
                        <td>
                          <div className="fw-semibold text-white">{r.user?.username || "—"}</div>
                          <div className="text-secondary" style={{ fontSize: "0.75rem" }}>{r.user?.email}</div>
                        </td>
                        <td>
                          <span className="text-white">Table {r.table?.tableNumber}</span>
                          <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
                            <FiUsers size={11} className="me-1" />{r.table?.capacity} seats
                          </div>
                        </td>
                        <td className="text-secondary small">{formatDate(r.reservationDate)}</td>
                        <td className="text-accent small">{r.slot}</td>
                        <td className="text-white">{r.guests}</td>
                        <td>
                          <span className={`res-status-badge ${STATUS_CONFIG[r.status]?.cls}`}>
                            {STATUS_CONFIG[r.status]?.label}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex gap-2 flex-wrap">
                            {r.status === "reserved" && (
                              <>
                                <button
                                  id={`complete-${r._id}`}
                                  className="btn btn-xs btn-success d-flex align-items-center gap-1"
                                  disabled={statusUpdatingId === r._id}
                                  onClick={() => updateStatus(r._id, "completed")}
                                  title="Mark completed"
                                >
                                  <FiCheckCircle size={13} />
                                  <span className="d-none d-xl-inline">Complete</span>
                                </button>
                                <button
                                  id={`admin-cancel-${r._id}`}
                                  className="btn btn-xs btn-danger d-flex align-items-center gap-1"
                                  disabled={statusUpdatingId === r._id}
                                  onClick={() => updateStatus(r._id, "cancelled")}
                                  title="Cancel reservation"
                                >
                                  <FiXCircle size={13} />
                                  <span className="d-none d-xl-inline">Cancel</span>
                                </button>
                              </>
                            )}
                            {r.status === "cancelled" && (
                              <button
                                id={`restore-${r._id}`}
                                className="btn btn-xs btn-outline-secondary d-flex align-items-center gap-1"
                                disabled={statusUpdatingId === r._id}
                                onClick={() => updateStatus(r._id, "reserved")}
                                title="Restore to reserved"
                              >
                                <FiRefreshCw size={13} />
                                <span className="d-none d-xl-inline">Restore</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Tables Tab ───────────────────────────── */}
        {activeTab === "tables" && (
          <div className="glass-card p-4">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h2 className="fs-5 fw-bold text-white mb-0">
                Restaurant Tables
                <span className="ms-2 badge bg-accent-subtle text-accent">{tables.length}</span>
              </h2>
              <button
                id="add-table-btn"
                className="btn btn-primary-gradient d-flex align-items-center gap-2 px-3"
                onClick={openAddModal}
              >
                <FiPlus size={16} /> Add Table
              </button>
            </div>

            {tablesLoading ? (
              <div className="py-4"><Spinner text="Loading tables..." /></div>
            ) : (
              <div className="row g-3">
                {tables.map((t) => (
                  <div key={t._id} className="col-sm-6 col-md-4 col-lg-3">
                    <div className="table-mgmt-card glass-card text-center p-3">
                      <div className="table-icon mx-auto mb-2">
                        <MdTableRestaurant size={22} />
                      </div>
                      <div className="text-white fw-bold mb-1">Table {t.tableNumber}</div>
                      <div className="text-secondary small mb-3">
                        <FiUsers size={12} className="me-1" />
                        {t.capacity} seats
                      </div>
                      <div className="d-flex gap-2 justify-content-center">
                        <button
                          id={`edit-table-${t._id}`}
                          className="btn btn-xs btn-outline-secondary d-flex align-items-center gap-1"
                          onClick={() => openEditModal(t)}
                        >
                          <FiEdit2 size={12} /> Edit
                        </button>
                        <button
                          id={`delete-table-${t._id}`}
                          className="btn btn-xs btn-outline-danger d-flex align-items-center gap-1"
                          onClick={() => confirmDeleteTable(t._id)}
                        >
                          <FiTrash2 size={12} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Table Form Modal ─────────────────────────── */}
      <div className="modal fade" id="tableFormModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered modal-sm">
          <div className="modal-content glass-card border-0">
            <div className="modal-header border-0 pb-0">
              <h5 className="modal-title text-white fw-bold">
                {editingTable ? "Edit Table" : "Add New Table"}
              </h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close" />
            </div>
            <form onSubmit={handleTableFormSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label htmlFor="tbl-number" className="form-label text-secondary small fw-semibold">TABLE NUMBER</label>
                  <div className="input-group input-group-glass">
                    <span className="input-group-text"><MdTableRestaurant size={15} /></span>
                    <input
                      id="tbl-number"
                      type="number"
                      className="form-control"
                      placeholder="e.g. 25"
                      value={tableForm.tableNumber}
                      min={1}
                      onChange={(e) => setTableForm((p) => ({ ...p, tableNumber: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div className="mb-2">
                  <label htmlFor="tbl-capacity" className="form-label text-secondary small fw-semibold">CAPACITY</label>
                  <div className="input-group input-group-glass">
                    <span className="input-group-text"><MdPeople size={15} /></span>
                    <input
                      id="tbl-capacity"
                      type="number"
                      className="form-control"
                      placeholder="e.g. 4"
                      value={tableForm.capacity}
                      min={1}
                      onChange={(e) => setTableForm((p) => ({ ...p, capacity: e.target.value }))}
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
                <button
                  id="save-table-btn"
                  type="submit"
                  className="btn btn-primary-gradient btn-sm px-4"
                  disabled={tableFormLoading}
                >
                  {tableFormLoading ? <span className="spinner-border spinner-border-sm" /> : editingTable ? "Update" : "Add Table"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* ── Delete Table Modal ────────────────────────── */}
      <div className="modal fade" id="deleteTableModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered modal-sm">
          <div className="modal-content glass-card border-0">
            <div className="modal-header border-0 pb-0">
              <h5 className="modal-title text-white fw-bold">Delete Table?</h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close" />
            </div>
            <div className="modal-body">
              <p className="text-secondary small">This action cannot be undone. All associated reservation records will remain.</p>
            </div>
            <div className="modal-footer border-0 pt-0">
              <button type="button" className="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
              <button
                id="confirm-delete-table-btn"
                type="button"
                className="btn btn-sm btn-danger"
                onClick={handleDeleteTable}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Stat Card Sub-component ──────────────────────────────────────────────────
const COLOR_MAP = {
  accent: "var(--accent)",
  blue: "#3b82f6",
  green: "#22c55e",
  red: "#ef4444",
};

const StatCard = ({ loading, icon, label, value, color }) => (
  <div className="col-sm-6 col-xl-3">
    <div className="stat-card glass-card p-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="stat-icon" style={{ color: COLOR_MAP[color] }}>{icon}</div>
      </div>
      {loading ? (
        <div className="placeholder-glow">
          <span className="placeholder col-6 rounded" />
        </div>
      ) : (
        <div className="stat-value" style={{ color: COLOR_MAP[color] }}>{value ?? "—"}</div>
      )}
      <div className="stat-label text-secondary small mt-1">{label}</div>
    </div>
  </div>
);

export default AdminDashboard;
