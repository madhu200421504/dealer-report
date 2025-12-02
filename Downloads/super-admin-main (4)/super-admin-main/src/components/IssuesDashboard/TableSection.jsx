// components/TableSection.js
import React, { useState, useEffect } from "react";
import {
  Edit2,
  Paperclip,
  ArrowUpDown,
  Eye,
  Calendar,
  User,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const TableSection = ({
  currentView,
  pagination,
  getPaginatedData,
  handleSort,
  openEditModal,
}) => {
  const [expandedRow, setExpandedRow] = useState(null);
  const [tableHeight, setTableHeight] = useState("h-[400px]");

  // Table height based on pageSize - reduced heights
  useEffect(() => {
    switch (pagination.pageSize) {
      case 10:
        setTableHeight("h-[450px]");
        break;
      case 20:
        setTableHeight("h-[550px]");
        break;
      case 50:
        setTableHeight("h-[800px]");
        break;
      case 100:
        setTableHeight("h-[1200px]");
        break;
      case 500:
        setTableHeight("h-[2000px]");
        break;
      default:
        setTableHeight("h-[400px]");
    }
  }, [pagination.pageSize]);

  const toggleRowExpand = (ticketId) => {
    setExpandedRow(expandedRow === ticketId ? null : ticketId);
  };

  const columns = [
    { key: "issue_no", label: "Issue #", sortable: true, width: "w-20" },
    { key: "date_reported", label: "Date", sortable: true, width: "w-28" },
    { key: "dealer_name", label: "Dealer", sortable: true, width: "w-36" },
    { key: "category", label: "Category", sortable: true, width: "w-28" },
    { key: "priority", label: "Priority", sortable: true, width: "w-24" },
    { key: "type", label: "Type", sortable: true, width: "w-28" },
    { key: "status", label: "Status", sortable: true, width: "w-28" },
    { key: "assigned_to", label: "Assigned To", sortable: true, width: "w-36" },
    { key: "subject", label: "Subject", sortable: false, width: "w-44" },
    { key: "actions", label: "Actions", sortable: false, width: "w-20" },
  ];

  const getPriorityBadge = (priority) => {
    const prio = priority || "Medium";
    const baseClasses =
      "inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-semibold transition-all duration-200";

    switch (prio) {
      case "High":
        return `${baseClasses} bg-red-100 text-red-800 border border-red-200`;
      case "Medium":
        return `${baseClasses} bg-yellow-100 text-yellow-800 border border-yellow-200`;
      case "Low":
        return `${baseClasses} bg-green-100 text-green-800 border border-green-200`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 border border-gray-200`;
    }
  };

  const getStatusBadge = (status) => {
    const stat = status || "open";
    const baseClasses =
      "inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-semibold transition-all duration-200";

    switch (stat) {
      case "open":
        return `${baseClasses} bg-yellow-100 text-yellow-800 border border-yellow-200`;
      case "closed":
        return `${baseClasses} bg-green-100 text-green-800 border border-green-200`;
      case "in_progress":
        return `${baseClasses} bg-[#222fb9]/10 text-[#222fb9] border border-[#222fb9]/20`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 border border-gray-200`;
    }
  };

  const getTypeBadge = (type) => {
    const issueType = type || "Bug";
    const baseClasses =
      "inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium";

    switch (issueType) {
      case "Bug":
        return `${baseClasses} bg-red-50 text-red-700 border border-red-200`;
      case "Clarification":
        return `${baseClasses} bg-purple-50 text-purple-700 border border-purple-200`;
      case "Feedback":
        return `${baseClasses} bg-[#222fb9]/10 text-[#222fb9] border border-[#222fb9]/20`;
      case "Enhancement":
        return `${baseClasses} bg-green-50 text-green-700 border border-green-200`;
      default:
        return `${baseClasses} bg-gray-50 text-gray-700 border border-gray-200`;
    }
  };

  return (
    <div
      className={`bg-gradient-to-r rounded-xl border border-gray-200 mx-6 mb-6 overflow-hidden shadow-lg ${tableHeight} flex flex-col transition-all duration-300`}
      style={{ margin: "5px" }}
    >
      {" "}
      {/* Table Header Stats - More Compact */}
      <div className="bg-white px-1 py-2 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-white/20 rounded">
              <Eye className="w-3.5 h-3.5 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-700">
                Issue Tracking
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-3 text-white/90 text-xs"></div>
        </div>
      </div>
      {/* Table Container - Dynamic Height with Scroll */}
      <div className="flex-1 overflow-auto">
        <div className="min-h-full">
          <table className="w-full">
            <thead className="sticky top-0 z-10 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
              <tr>
                <th className="w-6 px-1 py-2"></th>
                {columns.map(({ key, label, sortable, width }) => (
                  <th
                    key={key}
                    onClick={() => sortable && handleSort(key)}
                    className={`px-2 py-2 text-left text-xs font-bold uppercase tracking-wider text-gray-700 ${width} ${
                      sortable
                        ? "cursor-pointer hover:bg-gray-200 transition-colors"
                        : ""
                    } ${pagination.sortKey === key ? "text-[#222fb9]" : ""}`}
                  >
                    <div className="flex items-center gap-1">
                      <span className="truncate">{label}</span>
                      {sortable && (
                        <ArrowUpDown
                          className={`w-3 h-3 flex-shrink-0 ${
                            pagination.sortKey === key
                              ? "text-[#222fb9]"
                              : "text-gray-400"
                          }`}
                        />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {getPaginatedData().map((row, index) => (
                <React.Fragment key={row.ticket_id}>
                  {/* Main Row - More Compact */}
                  <tr
                    className={`hover:bg-gray-50 transition-colors cursor-pointer ${
                      expandedRow === row.ticket_id ? "bg-[#222fb9]/5" : ""
                    } ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}
                    onClick={() => toggleRowExpand(row.ticket_id)}
                  >
                    {/* Expand Button */}
                    <td className="px-1 py-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleRowExpand(row.ticket_id);
                        }}
                        className="p-0.5 hover:bg-gray-200 rounded transition-colors"
                      >
                        {expandedRow === row.ticket_id ? (
                          <ChevronUp className="w-3.5 h-3.5 text-gray-600" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-gray-600" />
                        )}
                      </button>
                    </td>

                    {/* Issue Number */}
                    <td className="px-2 py-1.5">
                      <span className="text-xs font-bold text-gray-900 bg-[#222fb9]/10 px-1.5 py-0.5 rounded">
                        #{row.issue_no || "N/A"}
                      </span>
                    </td>

                    {/* Date Reported */}
                    <td className="px-2 py-1.5">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-gray-900 truncate">
                            {row.date_reported || "-"}
                          </div>
                          {row.time_reported && (
                            <div className="text-xs text-gray-500 truncate">
                              {row.time_reported}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Dealer */}
                    <td className="px-2 py-1.5">
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-gray-900 truncate">
                          {row.dealer_name || "-"}
                        </div>
                        {row.dealer_code && (
                          <div className="text-xs text-gray-500 bg-gray-100 px-1 py-0.5 rounded truncate inline-block">
                            {row.dealer_code}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-2 py-1.5">
                      <span className="text-xs text-gray-700 font-medium truncate block">
                        {row.category || "-"}
                      </span>
                    </td>

                    {/* Priority */}
                    {/* <td className="px-2 py-1.5">
                      <span className={getPriorityBadge(row.priority)}>
                        {(row.priority || "Medium").charAt(0).toUpperCase() +
                          (row.priority || "Medium").slice(1)}
                      </span>
                    </td> */}

                    <td className="px-2 py-1.5">
                      <span className="text-xs text-gray-700 font-medium truncate block">
                        {(row.priority || "Medium").charAt(0).toUpperCase() +
                          (row.priority || "Medium").slice(1)}
                      </span>
                    </td>
                    {/* Type */}
                    {/* <td className="px-2 py-1.5">
                      <span className={getTypeBadge(row.type)}>
                        {(row.type || "Bug").charAt(0).toUpperCase() +
                          (row.type || "Bug").slice(1)}
                      </span>
                    </td> */}
                    <td className="px-2 py-1.5">
                      <span className="text-xs text-gray-700 font-medium truncate block">
                        {(row.type || "Bug").charAt(0).toUpperCase() +
                          (row.type || "Bug").slice(1)}
                      </span>
                    </td>
                    {/* Status */}
                    <td className="px-2 py-1.5">
                      <span className={getStatusBadge(row.status)}>
                        {row.status ? row.status.replace("_", " ") : "-"}
                      </span>
                    </td>

                    {/* Assigned To */}
                    <td className="px-2 py-1.5">
                      <div className="flex items-center gap-1 min-w-0">
                        <User className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <span
                          className={`text-xs truncate ${
                            row.assigned_to
                              ? "text-gray-900 font-medium"
                              : "text-gray-400 italic"
                          }`}
                        >
                          {row.assigned_to || "Unassigned"}
                        </span>
                      </div>
                    </td>

                    {/* Subject */}
                    <td className="px-2 py-1.5">
                      <div className="text-xs font-medium text-gray-900 line-clamp-2 min-w-0">
                        {row.subject || "-"}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-2 py-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(row.ticket_id);
                        }}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#222fb9] text-white rounded text-xs font-medium hover:bg-amber-600 transition-colors whitespace-nowrap"
                      >
                        <Edit2 className="w-2.5 h-2.5" />
                        Edit
                      </button>
                    </td>
                  </tr>

                  {/* Expanded Details Row - More Compact */}
                  {expandedRow === row.ticket_id && (
                    <tr className="border-b border-[#222fb9]/10">
                      <td
                        colSpan={columns.length + 1}
                        className="px-3 py-2 bg-[#222fb9]/5"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {/* Description */}
                          <div className="space-y-1">
                            <h4 className="text-xs font-semibold text-gray-900 flex items-center gap-1">
                              <div className="w-1 h-3 bg-[#222fb9] rounded"></div>
                              Description
                            </h4>
                            <div className="text-xs text-gray-700 bg-white p-2 rounded border border-gray-200 max-h-24 overflow-y-auto">
                              {row.description || "No description provided"}
                            </div>
                          </div>

                          {/* Resolution */}
                          <div className="space-y-1">
                            <h4 className="text-xs font-semibold text-gray-900 flex items-center gap-1">
                              <div className="w-1 h-3 bg-green-500 rounded"></div>
                              Resolution
                            </h4>
                            <div
                              className={`text-xs p-2 rounded border max-h-24 overflow-y-auto ${
                                row.resolution
                                  ? "text-gray-700 bg-green-50 border-green-200"
                                  : "text-gray-400 bg-gray-50 border-gray-200 italic"
                              }`}
                            >
                              {row.resolution || "No resolution yet"}
                            </div>
                          </div>

                          {/* Media & Reporter */}
                          <div className="space-y-2">
                            <h4 className="text-xs font-semibold text-gray-900 flex items-center gap-1">
                              <div className="w-1 h-3 bg-purple-500 rounded"></div>
                              Additional Info
                            </h4>

                            {/* Media */}
                            <div>
                              <span className="text-xs font-medium text-gray-600 block mb-0.5">
                                Media Files:
                              </span>
                              {row.media ? (
                                <div className="flex flex-wrap gap-1">
                                  {row.media
                                    .split(",")
                                    .map((mediaUrl, index) => (
                                      <a
                                        key={index}
                                        href={mediaUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#222fb9]/10 text-[#222fb9] rounded border border-[#222fb9]/20 hover:bg-[#222fb9]/20 text-xs"
                                      >
                                        <Paperclip className="w-2.5 h-2.5" />
                                        File {index + 1}
                                      </a>
                                    ))}
                                </div>
                              ) : (
                                <span className="text-gray-400 text-xs italic">
                                  No media attached
                                </span>
                              )}
                            </div>

                            {/* Reported By */}
                            <div>
                              <span className="text-xs font-medium text-gray-600 block mb-0.5">
                                Reported By:
                              </span>
                              <div className="flex items-center gap-1">
                                <User className="w-2.5 h-2.5 text-gray-400" />
                                <span className="text-xs text-gray-700">
                                  {row.reported_by || "Unknown"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>

          {/* Empty State - More Compact */}
          {getPaginatedData().length === 0 && (
            <div className="flex items-center justify-center h-24 bg-white">
              <div className="text-center">
                <Eye className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                <h3 className="text-xs font-semibold text-gray-900">
                  No records found
                </h3>
                <p className="text-gray-500 text-xs mt-0.5">
                  Adjust your filters or search criteria
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Table Footer - More Compact */}
      <div className="bg-gray-50 border-t border-gray-200 px-3 py-1.5 flex-shrink-0">
        <div className="flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <span className="text-gray-500">
              Page Size: <strong>{pagination.pageSize}</strong>
            </span>
          </div>
          <div className="font-medium">
            Total:{" "}
            <span className="text-[#222fb9] font-bold">
              {currentView.length}
            </span>{" "}
            issues
          </div>
        </div>
      </div>
    </div>
  );
};

export default TableSection;
