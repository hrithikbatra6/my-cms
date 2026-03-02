/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-empty-object-type */
"use client";

import { useState, useEffect, useTransition, useRef } from "react";
import { useSession } from "next-auth/react";
import {
  fetchAllTickets,
  fetchTicket,
  searchTickets,
  fetchTicketTypes,
  fetchTicketDepartments,
  fetchITStaff,
  createTicket,
  updateTicket,
  assignTicket,
  acceptTicketAs,
  addTicketEvent,
  updateTicketEvent,
  deleteTicketEvent,
} from "@/app/actions/helpdeskActions";
import { fetchAllUsersForHelpdesk } from "@/app/actions/userActions";

interface HelpdeskModuleProps {
  config: {};
}

const STATUS_COLORS: Record<string, string> = {
  New: "bg-blue-100 text-blue-700",
  Accepted: "bg-purple-100 text-purple-700",
  Pending: "bg-yellow-100 text-yellow-700",
  Rejected: "bg-red-100 text-red-700",
  Complete: "bg-green-100 text-green-700",
};

const STATUSES = ["New", "Accepted", "Pending", "Rejected", "Complete"];

const MATCH_LABELS: Record<string, string> = {
  message: "Message",
  location: "Location",
  computer: "Computer",
  submitter: "Submitter",
  assignee: "Assignee",
  type: "Type",
  department: "Department",
  events: "Events",
};

function priorityDot(p: number) {
  if (p >= 8) return "bg-red-500";
  if (p >= 5) return "bg-orange-400";
  if (p >= 3) return "bg-yellow-400";
  return "bg-green-400";
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function padTicket(n: number) {
  return `HD-${String(n).padStart(4, "0")}`;
}

function isITStaff(roles: string[]) {
  return roles?.some((r) => ["admin", "it-staff", "it-manager"].includes(r));
}

function isITManager(roles: string[]) {
  return roles?.some((r) => ["admin", "it-manager"].includes(r));
}

// ─── TicketList ────────────────────────────────────────────────────────────────

function TicketList({
  ticketData,
  onOpen,
  onPageChange,
  onFilterChange,
  onSearch,
  isITStaff,
  types,
  departments,
  itStaff,
  currentFilters,
  isLoading,
}: {
  ticketData: { tickets: any[]; total: number; page: number; totalPages: number };
  onOpen: (t: any) => void;
  onPageChange: (page: number) => void;
  onFilterChange: (filters: any) => void;
  onSearch: (q: string) => void;
  isITStaff: boolean;
  types: any[];
  departments: any[];
  itStaff: any[];
  currentFilters: any;
  isLoading: boolean;
}) {
  const [searchInput, setSearchInput] = useState(currentFilters.q || "");
  const isSearchMode = !!currentFilters.q;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    onSearch(searchInput.trim());
  }

  function handleClearSearch() {
    setSearchInput("");
    onSearch("");
  }

  return (
    <div className="space-y-4">
      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
            🔍
          </span>
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search tickets — HD-0042, location, computer, submitter..."
            className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors flex-shrink-0"
        >
          Search
        </button>
        {isSearchMode && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="px-4 py-2.5 border border-gray-300 text-gray-600 text-sm rounded-lg hover:bg-gray-50 transition-colors flex-shrink-0"
          >
            Clear
          </button>
        )}
      </form>

      {/* Active search banner */}
      {isSearchMode && (
        <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm">
          <span className="text-blue-700">
            Results for{" "}
            <span className="font-semibold">&quot;{currentFilters.q}&quot;</span>
          </span>
          <span className="text-blue-400 text-xs ml-1">— ranked by relevance</span>
          <button
            onClick={handleClearSearch}
            className="ml-auto text-blue-400 hover:text-blue-700 text-xs underline"
          >
            Back to all tickets
          </button>
        </div>
      )}

      {/* Filters — hidden in search mode */}
      {!isSearchMode && (
        <div className="flex flex-wrap gap-2 items-center">
          <select
            value={currentFilters.status || ""}
            onChange={(e) =>
              onFilterChange({ ...currentFilters, status: e.target.value, page: 1 })
            }
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={currentFilters.typeId || ""}
            onChange={(e) =>
              onFilterChange({ ...currentFilters, typeId: e.target.value, page: 1 })
            }
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
          >
            <option value="">All Types</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            value={currentFilters.priority || ""}
            onChange={(e) =>
              onFilterChange({ ...currentFilters, priority: e.target.value, page: 1 })
            }
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
          >
            <option value="">All Priorities</option>
            <option value="high">High (7–10)</option>
            <option value="medium">Medium (4–6)</option>
            <option value="low">Low (1–3)</option>
          </select>

          {isITStaff && (
            <select
              value={currentFilters.assignedToId || ""}
              onChange={(e) =>
                onFilterChange({
                  ...currentFilters,
                  assignedToId: e.target.value,
                  page: 1,
                })
              }
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
            >
              <option value="">All Assignees</option>
              <option value="unassigned">Unassigned</option>
              {itStaff.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          )}

          {Object.values(currentFilters).some(Boolean) && (
            <button
              onClick={() => onFilterChange({})}
              className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Count row */}
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>
          {ticketData.total.toLocaleString()} ticket
          {ticketData.total !== 1 ? "s" : ""}
          {isSearchMode ? " found" : " total"}
        </span>
        {ticketData.totalPages > 1 && (
          <span>
            Page {ticketData.page} of {ticketData.totalPages}
          </span>
        )}
      </div>

      {/* Cards */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : ticketData.tickets.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          {isSearchMode ? (
            <>
              No tickets match{" "}
              <span className="font-medium text-gray-600">
                "{currentFilters.q}"
              </span>
              <br />
              <button
                onClick={handleClearSearch}
                className="mt-2 text-blue-500 hover:text-blue-700 underline text-xs"
              >
                Back to all tickets
              </button>
            </>
          ) : (
            "No tickets found."
          )}
        </div>
      ) : (
        <div className="divide-y divide-gray-100 bg-white rounded-xl border border-gray-200 overflow-hidden">
          {ticketData.tickets.map((ticket) => (
            <div
              key={ticket.id}
              onClick={() => onOpen(ticket)}
              className="px-5 py-4 hover:bg-gray-50 cursor-pointer transition-colors flex items-start gap-4"
            >
              <div
                className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${priorityDot(ticket.priority)}`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-medium text-gray-500">
                    {padTicket(ticket.ticketNumber)}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      STATUS_COLORS[ticket.status] || "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {ticket.status}
                  </span>
                  <span className="text-xs text-gray-400">{ticket.type?.name}</span>
                  <span className="text-xs text-gray-300">·</span>
                  <span className="text-xs text-gray-400">
                    {ticket.department?.name}
                  </span>

                  {/* Match reason pills */}
                  {isSearchMode && ticket._matchReasons?.length > 0 && (
                    <div className="flex gap-1 ml-1">
                      {ticket._matchReasons.slice(0, 3).map((r: string) => (
                        <span
                          key={r}
                          className="text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 px-1.5 py-0.5 rounded"
                        >
                          {MATCH_LABELS[r] || r}
                        </span>
                      ))}
                      {ticket._matchReasons.length > 3 && (
                        <span className="text-xs text-gray-400">
                          +{ticket._matchReasons.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-900 mt-1 line-clamp-2">
                  {ticket.message}
                </p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-xs text-gray-400">
                    {ticket.submittedBy?.name}
                  </span>
                  {ticket.assignedTo && (
                    <>
                      <span className="text-xs text-gray-300">→</span>
                      <span className="text-xs text-gray-500">
                        {ticket.assignedTo.name}
                      </span>
                    </>
                  )}
                  {ticket._count?.events > 0 && (
                    <span className="text-xs text-gray-400">
                      {ticket._count.events} event
                      {ticket._count.events !== 1 ? "s" : ""}
                    </span>
                  )}
                  <span className="text-xs text-gray-300 ml-auto">
                    {formatDate(ticket.createdAt)}
                  </span>
                </div>
              </div>
              <span className="text-xs font-bold text-gray-500 shrink-0">
                P{ticket.priority}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {ticketData.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => onPageChange(ticketData.page - 1)}
            disabled={ticketData.page <= 1}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            ← Previous
          </button>

          <div className="flex items-center gap-1">
            {Array.from(
              { length: Math.min(7, ticketData.totalPages) },
              (_, i) => {
                let pageNum: number;
                if (ticketData.totalPages <= 7) {
                  pageNum = i + 1;
                } else if (ticketData.page <= 4) {
                  pageNum = i + 1;
                } else if (ticketData.page >= ticketData.totalPages - 3) {
                  pageNum = ticketData.totalPages - 6 + i;
                } else {
                  pageNum = ticketData.page - 3 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => onPageChange(pageNum)}
                    className={`w-8 h-8 text-sm rounded-lg transition-colors ${
                      pageNum === ticketData.page
                        ? "bg-blue-600 text-white"
                        : "border border-gray-300 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              }
            )}
          </div>

          <button
            onClick={() => onPageChange(ticketData.page + 1)}
            disabled={ticketData.page >= ticketData.totalPages}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

// ─── CreateTicketForm ──────────────────────────────────────────────────────────

function CreateTicketForm({
  types,
  departments,
  allUsers,
  userId,
  onCreated,
  onCancel,
}: {
  types: any[];
  departments: any[];
  allUsers: any[];
  userId: string;
  onCreated: () => void;
  onCancel: () => void;
}) {
  const [typeId, setTypeId] = useState(types[0]?.id || "");
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || "");
  const [serviceLocation, setServiceLocation] = useState("");
  const [additionalUserIds, setAdditionalUserIds] = useState<string[]>([]);
  const [priority, setPriority] = useState(5);
  const [computerName, setComputerName] = useState("");
  const [message, setMessage] = useState("");
  const [privateMessage, setPrivateMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      await createTicket({
        typeId,
        departmentId,
        serviceLocation,
        additionalUserIds,
        priority,
        computerName: computerName || undefined,
        message,
        privateMessage: privateMessage || undefined,
      });
      onCreated();
    } catch (e: any) {
      setError(e.message);
      setIsLoading(false);
    }
  }

  function toggleUser(uid: string) {
    setAdditionalUserIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-700 uppercase tracking-wide">
              Ticket Type *
            </label>
            <select
              value={typeId}
              onChange={(e) => setTypeId(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-700 uppercase tracking-wide">
              Department *
            </label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-700 uppercase tracking-wide">
              Service Location *
            </label>
            <input
              value={serviceLocation}
              onChange={(e) => setServiceLocation(e.target.value)}
              placeholder="e.g. Floor 2, Desk 14"
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-700 uppercase tracking-wide">
              Computer Name
            </label>
            <input
              value={computerName}
              onChange={(e) => setComputerName(e.target.value)}
              placeholder="e.g. PC-0042"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-gray-700 uppercase tracking-wide">
              Priority
            </label>
            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${priorityDot(priority)}`} />
              <span className="text-sm font-bold text-gray-900">{priority} / 10</span>
            </div>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>1 — Low</span>
            <span>5 — Medium</span>
            <span>10 — Critical</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-gray-700 uppercase tracking-wide">
            Attach Additional Users
          </label>
          <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
            {allUsers
              .filter((u) => u.id !== userId)
              .map((u) => (
                <label
                  key={u.id}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={additionalUserIds.includes(u.id)}
                    onChange={() => toggleUser(u.id)}
                    className="rounded border-gray-300 text-blue-600"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{u.name}</p>
                    <p className="text-xs text-gray-400">{u.email}</p>
                  </div>
                </label>
              ))}
          </div>
          {additionalUserIds.length > 0 && (
            <p className="text-xs text-blue-600">
              {additionalUserIds.length} user
              {additionalUserIds.length > 1 ? "s" : ""} attached
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-700 uppercase tracking-wide">
            Message *
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe the issue in detail..."
            required
            rows={4}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-700 uppercase tracking-wide flex items-center gap-2">
            Private Message
            <span className="text-xs font-normal text-gray-400 normal-case tracking-normal">
              (visible to IT staff only)
            </span>
          </label>
          <textarea
            value={privateMessage}
            onChange={(e) => setPrivateMessage(e.target.value)}
            placeholder="Any additional notes for IT staff..."
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-yellow-50"
          />
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isLoading ? "Submitting..." : "Submit Ticket"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── EventRow ─────────────────────────────────────────────────────────────────

function EventRow({
  event,
  itStaff,
  canEdit,
  canDelete,
  isPending,
  onUpdate,
  onDelete,
}: {
  event: any;
  itStaff: any[];
  canEdit: boolean;
  canDelete: boolean;
  isPending: boolean;
  onUpdate: (data: any) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [desc, setDesc] = useState(event.description);
  const [status, setStatus] = useState(event.status);
  const [minutes, setMinutes] = useState(event.minutes);
  const [userId, setUserId] = useState(event.user?.id || "");

  function handleSave() {
    onUpdate({ description: desc, status, minutes, userId });
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="p-4 bg-blue-50 space-y-3">
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          rows={2}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-none"
        />
        <div className="grid grid-cols-3 gap-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm"
          />
          <select
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm"
          >
            {itStaff.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            disabled={isPending}
            className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            Save
          </button>
          <button
            onClick={() => setEditing(false)}
            className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs rounded hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`px-5 py-4 flex items-start gap-4 ${
        event.isSystemGenerated ? "bg-blue-50" : ""
      }`}
    >
      <div className="flex-shrink-0 text-xs text-gray-400 w-28 pt-0.5">
        {formatDate(event.createdAt)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900">
          {event.isSystemGenerated && (
            <span className="text-xs text-blue-500 mr-1.5">🤖</span>
          )}
          {event.description}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">
          {event.user?.name}
          {event.minutes > 0 && (
            <span className="ml-2 text-gray-500">{event.minutes} min</span>
          )}
        </p>
      </div>
      <div className="flex-shrink-0">
        <span
          className={`text-xs px-2 py-1 rounded-full font-medium ${
            STATUS_COLORS[event.status] || "bg-gray-100 text-gray-600"
          }`}
        >
          {event.status}
        </span>
      </div>
      {(canEdit || canDelete) && !event.isSystemGenerated && (
        <div className="flex-shrink-0 flex gap-1">
          {canEdit && (
            <button
              onClick={() => setEditing(true)}
              className="text-xs text-gray-400 hover:text-blue-600 px-1.5 transition-colors"
              title="Edit event"
            >
              ✎
            </button>
          )}
          {canDelete && (
            <button
              onClick={onDelete}
              disabled={isPending}
              className="text-xs text-gray-400 hover:text-red-600 px-1.5 transition-colors disabled:opacity-50"
              title="Delete event"
            >
              ✕
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── TicketDetail ─────────────────────────────────────────────────────────────

function TicketDetail({
  ticket,
  itStaff,
  allUsers,
  types,
  departments,
  roles,
  userId,
  onRefresh,
}: {
  ticket: any;
  itStaff: any[];
  allUsers: any[];
  types: any[];
  departments: any[];
  roles: string[];
  userId: string;
  onRefresh: () => Promise<void>;
}) {
  const canEdit = isITStaff(roles);
  const canAssign = isITManager(roles);
  const [isPending, startTransition] = useTransition();
  const [editMode, setEditMode] = useState(false);

  const [typeId, setTypeId] = useState(ticket.type?.id || "");
  const [departmentId, setDepartmentId] = useState(ticket.department?.id || "");
  const [serviceLocation, setServiceLocation] = useState(ticket.serviceLocation || "");
  const [priority, setPriority] = useState(ticket.priority || 5);
  const [computerName, setComputerName] = useState(ticket.computerName || "");
  const [message, setMessage] = useState(ticket.message || "");
  const [privateMessage, setPrivateMessage] = useState(ticket.privateMessage || "");
  const [additionalUserIds, setAdditionalUserIds] = useState<string[]>(
    ticket.additionalUsers?.map((au: any) => au.user.id) || []
  );

  const [assigneeId, setAssigneeId] = useState(ticket.assignedTo?.id || "");

  const [eventDesc, setEventDesc] = useState("");
  const [eventStatus, setEventStatus] = useState("Pending");
  const [eventMinutes, setEventMinutes] = useState(0);
  const [eventUserId, setEventUserId] = useState(userId);
  const [addingEvent, setAddingEvent] = useState(false);

  // Keep local fields in sync when ticket prop updates (e.g. after full detail loads)
  useEffect(() => {
    setTypeId(ticket.type?.id || "");
    setDepartmentId(ticket.department?.id || "");
    setServiceLocation(ticket.serviceLocation || "");
    setPriority(ticket.priority || 5);
    setComputerName(ticket.computerName || "");
    setMessage(ticket.message || "");
    setPrivateMessage(ticket.privateMessage || "");
    setAdditionalUserIds(ticket.additionalUsers?.map((au: any) => au.user.id) || []);
    setAssigneeId(ticket.assignedTo?.id || "");
  }, [ticket.id]);

  function handleSaveTicket() {
    startTransition(async () => {
      await updateTicket(ticket.id, {
        typeId,
        departmentId,
        serviceLocation,
        priority,
        computerName: computerName || undefined,
        message,
        privateMessage: privateMessage || undefined,
        additionalUserIds,
      });
      await onRefresh();
      setEditMode(false);
    });
  }

  function handleAssign() {
    if (!assigneeId) return;
    startTransition(async () => {
      await assignTicket(ticket.id, assigneeId);
      await onRefresh();
    });
  }

  function handleAcceptAs(type: "User" | "Infrastructure" | "Project" | "External") {
    startTransition(async () => {
      await acceptTicketAs(ticket.id, type);
      await onRefresh();
    });
  }

  function handleAddEvent() {
    if (!eventDesc.trim()) return;
    startTransition(async () => {
      await addTicketEvent(ticket.id, {
        description: eventDesc,
        status: eventStatus,
        minutes: eventMinutes,
        userId: eventUserId,
      });
      setEventDesc("");
      setEventMinutes(0);
      setAddingEvent(false);
      await onRefresh();
    });
  }

  function handleDeleteEvent(eventId: string) {
    if (!confirm("Delete this event?")) return;
    startTransition(async () => {
      await deleteTicketEvent(eventId);
      await onRefresh();
    });
  }

  function toggleAdditionalUser(uid: string) {
    setAdditionalUserIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  }

  const eventsLoading = !ticket.events;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={`text-sm px-3 py-1 rounded-full font-medium ${
                STATUS_COLORS[ticket.status] || "bg-gray-100 text-gray-600"
              }`}
            >
              {ticket.status}
            </span>
            <div className="flex items-center gap-1.5">
              <div className={`w-2.5 h-2.5 rounded-full ${priorityDot(ticket.priority)}`} />
              <span className="text-sm font-medium text-gray-700">
                Priority {ticket.priority}
              </span>
            </div>
          </div>
          {canEdit && (
            <button
              onClick={() => setEditMode(!editMode)}
              className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                editMode
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {editMode ? "Editing..." : "Edit Ticket"}
            </button>
          )}
        </div>

        {editMode ? (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase tracking-wide">
                  Type
                </label>
                <select
                  value={typeId}
                  onChange={(e) => setTypeId(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                >
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase tracking-wide">
                  Department
                </label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase tracking-wide">
                  Service Location
                </label>
                <input
                  value={serviceLocation}
                  onChange={(e) => setServiceLocation(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase tracking-wide">
                  Computer Name
                </label>
                <input
                  value={computerName}
                  onChange={(e) => setComputerName(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase tracking-wide flex justify-between">
                <span>Priority</span>
                <span className="font-bold">{priority} / 10</span>
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase tracking-wide">
                Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase tracking-wide">
                Private Message (IT Only)
              </label>
              <textarea
                value={privateMessage}
                onChange={(e) => setPrivateMessage(e.target.value)}
                rows={2}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-none bg-yellow-50"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase tracking-wide">
                Additional Users
              </label>
              <div className="max-h-28 overflow-y-auto border border-gray-200 rounded divide-y divide-gray-100">
                {allUsers.map((u) => (
                  <label
                    key={u.id}
                    className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={additionalUserIds.includes(u.id)}
                      onChange={() => toggleAdditionalUser(u.id)}
                      className="rounded border-gray-300 text-blue-600"
                    />
                    <span className="text-sm text-gray-900">{u.name}</span>
                    <span className="text-xs text-gray-400">{u.email}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSaveTicket}
                disabled={isPending}
                className="flex-1 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {isPending ? "Saving..." : "Save Changes"}
              </button>
              <button
                onClick={() => setEditMode(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
              <div>
                <p className="text-xs text-gray-400">Type</p>
                <p className="font-medium">{ticket.type?.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Department</p>
                <p className="font-medium">{ticket.department?.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Service Location</p>
                <p className="font-medium">{ticket.serviceLocation}</p>
              </div>
              {ticket.computerName && (
                <div>
                  <p className="text-xs text-gray-400">Computer Name</p>
                  <p className="font-medium font-mono">{ticket.computerName}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-gray-400">Submitted By</p>
                <p className="font-medium">{ticket.submittedBy?.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Submitted</p>
                <p className="font-medium">{formatDate(ticket.createdAt)}</p>
              </div>
            </div>

            <div>
              <p className="text-xs text-gray-400 mb-1">Message</p>
              <p className="text-sm text-gray-900 bg-gray-50 rounded-lg p-3 whitespace-pre-wrap">
                {ticket.message}
              </p>
            </div>

            {canEdit && ticket.privateMessage && (
              <div>
                <p className="text-xs text-gray-400 mb-1">Private Message (IT Only)</p>
                <p className="text-sm text-gray-900 bg-yellow-50 border border-yellow-200 rounded-lg p-3 whitespace-pre-wrap">
                  {ticket.privateMessage}
                </p>
              </div>
            )}

            {ticket.additionalUsers?.length > 0 && (
              <div>
                <p className="text-xs text-gray-400 mb-1">Additional Users</p>
                <div className="flex flex-wrap gap-1.5">
                  {ticket.additionalUsers.map((au: any) => (
                    <span
                      key={au.user.id}
                      className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full"
                    >
                      {au.user.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* IT Staff Controls */}
      {canEdit && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-5">
          <h3 className="text-sm font-semibold text-gray-900">IT Staff Controls</h3>

          <div className="space-y-2">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Accept As</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(["User", "Infrastructure", "Project", "External"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => handleAcceptAs(type)}
                  disabled={isPending}
                  className="py-2 px-3 text-xs font-medium border-2 border-purple-200 text-purple-700 bg-purple-50 rounded-lg hover:bg-purple-100 hover:border-purple-400 disabled:opacity-50 transition-colors"
                >
                  Accept as {type}
                </button>
              ))}
            </div>
          </div>

          {canAssign && (
            <div className="space-y-2">
              <p className="text-xs text-gray-500 uppercase tracking-wide">Assign Ticket</p>
              <div className="flex gap-2">
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">Select IT staff member...</option>
                  {itStaff.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleAssign}
                  disabled={isPending || !assigneeId}
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  Assign
                </button>
              </div>
              {ticket.assignedTo && (
                <p className="text-xs text-gray-500">
                  Currently assigned to{" "}
                  <span className="font-medium">{ticket.assignedTo.name}</span>
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Events */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">
            Events{!eventsLoading && ` (${ticket.events?.length || 0})`}
          </h3>
          {canEdit && !addingEvent && !eventsLoading && (
            <button
              onClick={() => setAddingEvent(true)}
              className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              + Add Event
            </button>
          )}
        </div>

        {/* Add event form */}
        {addingEvent && canEdit && (
          <div className="p-5 border-b border-gray-200 bg-gray-50 space-y-3">
            <textarea
              value={eventDesc}
              onChange={(e) => setEventDesc(e.target.value)}
              placeholder="Event description..."
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-gray-500">Status</label>
                <select
                  value={eventStatus}
                  onChange={(e) => setEventStatus(e.target.value)}
                  className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-500">Minutes</label>
                <input
                  type="number"
                  min={0}
                  value={eventMinutes}
                  onChange={(e) => setEventMinutes(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-500">User</label>
                <select
                  value={eventUserId}
                  onChange={(e) => setEventUserId(e.target.value)}
                  className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                >
                  {itStaff.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAddEvent}
                disabled={isPending || !eventDesc.trim()}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {isPending ? "Saving..." : "Save Event"}
              </button>
              <button
                onClick={() => setAddingEvent(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Events list */}
        <div className="divide-y divide-gray-100">
          {eventsLoading ? (
            <div className="px-5 py-8 flex justify-center">
              <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : ticket.events.length === 0 ? (
            <div className="px-5 py-8 text-center text-gray-400 text-sm">
              No events yet.
            </div>
          ) : (
            ticket.events.map((event: any) => (
              <EventRow
                key={event.id}
                event={event}
                itStaff={itStaff}
                canEdit={canEdit && !event.isSystemGenerated}
                canDelete={roles.includes("admin") && !event.isSystemGenerated}
                isPending={isPending}
                onUpdate={async (data) => {
                  await updateTicketEvent(event.id, data);
                  onRefresh();
                }}
                onDelete={() => handleDeleteEvent(event.id)}
              />
            ))
          )}
        </div>

        {/* Total minutes footer */}
        {!eventsLoading && ticket.events?.some((e: any) => e.minutes > 0) && (
          <div className="px-5 py-3 bg-gray-50 border-t border-gray-200 flex justify-end">
            <p className="text-xs text-gray-500">
              Total time logged:{" "}
              <span className="font-semibold text-gray-900">
                {ticket.events.reduce(
                  (sum: number, e: any) => sum + (e.minutes || 0),
                  0
                )}{" "}
                minutes
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── HelpdeskModule (root) ────────────────────────────────────────────────────

export function HelpdeskModule({ config }: HelpdeskModuleProps) {
  const { data: session } = useSession();
  const roles: string[] = (session?.user as any)?.roles || [];
  const userId = (session?.user as any)?.id || "";

  const [view, setView] = useState<"list" | "create" | "detail">("list");
  const [ticketData, setTicketData] = useState<{
    tickets: any[];
    total: number;
    page: number;
    totalPages: number;
  }>({ tickets: [], total: 0, page: 1, totalPages: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<any>({});

  const [types, setTypes] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [itStaff, setITStaff] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ── load helpers ──────────────────────────────────────────

  async function loadTickets(page = 1, f = filters) {
    setIsLoading(true);
    let data;
    if (f.q?.trim().length >= 2) {
      data = await searchTickets(f.q.trim(), { page });
    } else {
      const { q: _q, ...rest } = f; // strip q when not searching
      data = await fetchAllTickets({ ...rest, page });
    }
    setTicketData(
      data && Array.isArray(data.tickets)
        ? data
        : { tickets: [], total: 0, page: 1, totalPages: 0 }
    );
    console.log('loadTickets result:', data); // ← add this
    setCurrentPage(page);
    setIsLoading(false);
  }

  useEffect(() => {
    async function init() {
      setIsLoading(true);
      const [ty, d, it, u] = await Promise.all([
        fetchTicketTypes(),
        fetchTicketDepartments(),
        fetchITStaff(),
        fetchAllUsersForHelpdesk(),
      ]);
      setTypes(Array.isArray(ty) ? ty : []);
      setDepartments(Array.isArray(d) ? d : []);
      setITStaff(Array.isArray(it) ? it : []);
      setAllUsers(Array.isArray(u) ? u : []);
      await loadTickets(1, {});
    }
    init();
  }, []);

  /**
   * Refresh the selected ticket by fetching its full detail directly.
   * NEVER update selectedTicket from list data — list data has events: undefined.
   */
  async function refreshSelectedTicket() {
    if (!selectedTicket) return;
    const full = await fetchTicket(selectedTicket.id);
    if (full) setSelectedTicket(full);
  }

  /**
   * Open a ticket: optimistically show list data immediately,
   * then replace with full detail (which includes events).
   */
  async function openTicketById(ticket: any) {
    // Show immediately with whatever data we have (events may be undefined here)
    setSelectedTicket(ticket);
    setView("detail");
    // Fetch full detail with events, privateMessage, additionalUsers
    const full = await fetchTicket(ticket.id);
    console.log('fetchTicket result:', full); // ← add this
    if (full) setSelectedTicket(full);
  }

  function goToList() {
    setView("list");
    setSelectedTicket(null);
  }

  if (isLoading && view === "list" && ticketData.tickets.length === 0) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {view !== "list" && (
            <button
              onClick={goToList}
              className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
            >
              ← Back
            </button>
          )}
          <h2 className="text-lg font-semibold text-gray-900">
            {view === "list"
              ? "Helpdesk"
              : view === "create"
              ? "Raise a Ticket"
              : padTicket(selectedTicket?.ticketNumber)}
          </h2>
        </div>
        {view === "list" && (
          <button
            onClick={() => setView("create")}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
          >
            + Raise a Ticket
          </button>
        )}
      </div>

      {/* Views */}
      {view === "list" && (
        <TicketList
          ticketData={ticketData}
          onOpen={openTicketById}
          onPageChange={(page) => loadTickets(page)}
          onFilterChange={(f) => {
            const next = { ...f };
            setFilters(next);
            loadTickets(1, next);
          }}
          onSearch={(q) => {
            const next = q ? { q } : {};
            setFilters(next);
            loadTickets(1, next);
          }}
          isITStaff={isITStaff(roles)}
          types={types}
          departments={departments}
          itStaff={itStaff}
          currentFilters={filters}
          isLoading={isLoading}
        />
      )}

      {view === "create" && (
        <CreateTicketForm
          types={types}
          departments={departments}
          allUsers={allUsers}
          userId={userId}
          onCreated={async () => {
            await loadTickets(1, filters);
            setView("list");
          }}
          onCancel={goToList}
        />
      )}

      {view === "detail" && selectedTicket && (
        <TicketDetail
          ticket={selectedTicket}
          itStaff={itStaff}
          allUsers={allUsers}
          types={types}
          departments={departments}
          roles={roles}
          userId={userId}
          onRefresh={refreshSelectedTicket}
        />
      )}
    </div>
  );
}