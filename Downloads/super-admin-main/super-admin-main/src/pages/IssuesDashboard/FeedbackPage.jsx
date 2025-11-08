import React, { useState } from "react";
import {
  CheckCircle,
  Calendar,
  User,
  Tag,
  AlertCircle,
  FileText,
  MessageSquare,
  Send,
} from "lucide-react";

const FeedbackPage = () => {
  const [formData, setFormData] = useState({
    date_reported: "",
    reported_by: "",
    category: "",
    status: "open",
    subject: "",
    description: "",
    media: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // File icon helper function
  const getFileIcon = (fileName) => {
    const ext = fileName.split(".").pop()?.toLowerCase();

    switch (ext) {
      case "pdf":
        return "📄";
      case "xlsx":
      case "xls":
        return "📊";
      case "jpg":
      case "jpeg":
      case "png":
        return "🖼️";
      case "doc":
      case "docx":
        return "📝";
      default:
        return "📎";
    }
  };

  // File remove function
  const removeFile = (fileNameToRemove) => {
    const currentFiles = formData.media.split(", ");
    const updatedFiles = currentFiles.filter(
      (file) => file !== fileNameToRemove
    );

    setFormData((prev) => ({
      ...prev,
      media: updatedFiles.join(", "),
    }));

    // Reset file input
    const fileInput = document.getElementById("media");
    if (fileInput) {
      fileInput.value = "";
    }
  };

  // Handle file selection
  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      // Check file sizes (max 10MB)
      const oversizedFiles = Array.from(files).filter(
        (file) => file.size > 10 * 1024 * 1024
      );

      if (oversizedFiles.length > 0) {
        setSubmitMessage("❌ Some files exceed 10MB limit");
        return;
      }

      const fileNames = Array.from(files)
        .map((file) => file.name)
        .join(", ");
      setFormData((prev) => ({
        ...prev,
        media: fileNames,
      }));
    }
  };

  const handleSubmit = async () => {
    // ✅ Basic validation for all required fields
    if (
      !formData.subject.trim() ||
      !formData.description.trim() ||
      !formData.reported_by.trim() ||
      !formData.category.trim()
    ) {
      setSubmitMessage(
        "❌ Please fill in all required fields: Subject, Description, Reported By, and Category."
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage("");

    try {
      // Get current date and time
      const now = new Date();
      const currentDate = now.toISOString().split("T")[0];
      const currentTime = now.toTimeString().split(" ")[0];

      // Create API data object
      const apiData = {
        date_reported: formData.date_reported || currentDate,
        time_reported: currentTime,
        reported_by: formData.reported_by,
        category: formData.category,
        status: formData.status || "open",
        subject: formData.subject,
        description: formData.description,
        media: formData.media || "",
      };

      console.log("Sending data to API:", apiData);

      const response = await fetch(
        "https://api.smartassistapp.in/api/global/create-new/issue",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(apiData),
        }
      );

      console.log("Response status:", response.status);

      if (response.ok) {
        const result = await response.json();
        setSubmitMessage(
          "🎉 Ticket submitted successfully! Ticket ID: " +
            (result.ticket_id || result.issue_no)
        );

        // Reset form
        setFormData({
          date_reported: "",
          reported_by: "",
          category: "",
          status: "open",
          subject: "",
          description: "",
          media: "",
        });

        // Reset file input
        const fileInput = document.getElementById("media");
        if (fileInput) fileInput.value = "";
      } else {
        let errorText = "Unknown error";
        try {
          const errorData = await response.json();
          errorText = errorData.message || JSON.stringify(errorData);
        } catch (e) {
          errorText = await response.text();
        }

        setSubmitMessage(
          `❌ Failed to submit ticket. Error: ${response.status} - ${errorText}`
        );
        console.error("API Error:", errorText);
      }
    } catch (error) {
      console.error("Network Error:", error);
      setSubmitMessage(
        "⚠️ Network error. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearMessage = () => {
    setSubmitMessage("");
  };

  return (
    <div className="bg-gradient-to-br from-slate-50 via-[#222fb9]/10 to-[#222fb9]/20 flex items-center justify-center p-2">
      {/* Background decorative elements */}
      <div className="bg-gradient-to-br from-slate-50 via-[#222fb9]/10 to-[#222fb9]/20 overflow-auto zoom-[2]">
        <div className="w-full h-full flex items-center justify-center p-2"></div>
      </div>

      <div className="relative w-full max-w-7xl lg:max-w-full bg-white/90 backdrop-blur-sm rounded-xl shadow-xl px-10 py-5">
        <div className="text-center mb-9 flex justify-center">
          <div className="inline-flex items-center justify-center w-8 h-8 bg-[#222fb9] rounded-xl shadow-md mb-6">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-[#222fb9] to-[#222fb9] bg-clip-text text-transparent">
            Create New Ticket
          </h2>
        </div>

        {/* Submission Message */}
        {submitMessage && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              submitMessage.includes("❌") || submitMessage.includes("⚠️")
                ? "bg-red-50 text-red-800"
                : "bg-green-50 text-green-800"
            } transition-all duration-300`}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                {submitMessage.includes("🎉") ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-500" />
                )}
                <span className="font-medium text-sm">{submitMessage}</span>
              </div>
              <button
                onClick={clearMessage}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Required field indicator styling */}
        <style jsx>{`
          .required-field::after {
            content: " *";
            color: #dc2626; /* dark red */
            font-weight: bold;
          }
        `}</style>

        {/* 3 Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Column 1: Basic Information */}
          <div className="space-y-10">
            <div className="flex items-center gap-5 mb-0"></div>

            {/* Date Reported */}
            <div>
              <label
                htmlFor="date_reported"
                className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2"
              >
                <Calendar className="w-4 h-4 text-[#222fb9]" />
                Date Reported
              </label>
              <input
                type="date"
                id="date_reported"
                value={formData.date_reported}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-lg focus:ring-2 focus:ring-[#222fb9] focus:border-[#222fb9] transition-all duration-200 bg-white/50"
              />
            </div>

            {/* Reported By */}
            <div>
              <label
                htmlFor="reported_by"
                className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2 required-field"
              >
                <User className="w-4 h-4 text-[#222fb9]" />
                Reported By
              </label>
              <input
                type="text"
                id="reported_by"
                value={formData.reported_by}
                onChange={handleChange}
                placeholder="Enter your name"
                className="w-full px-3 py-2.5 rounded-lg focus:ring-2 focus:ring-[#222fb9] focus:border-[#222fb9] transition-all duration-200 bg-white/50"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="category"
                className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2 required-field"
              >
                <Tag className="w-4 h-4 text-[#222fb9]" />
                Category
              </label>
              <select
                id="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-lg focus:ring-2 focus:ring-[#222fb9] focus:border-[#222fb9] transition-all duration-200 bg-white/50 appearance-none cursor-pointer"
                required
              >
                <option value="">Select Category</option>
                <option>Analytics</option>
                <option>Call Analysis</option>
                <option>Dashboard</option>
                <option>Enquiries</option>
                <option>Follow-ups</option>
                <option>Login</option>
                <option>Other</option>
                <option>Test-drive</option>
              </select>
            </div>
          </div>

          {/* Column 2: Ticket Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-5 mb-0"></div>

            {/* Status */}
            <div>
              <label
                htmlFor="status"
                className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2"
              >
                <AlertCircle className="w-4 h-4 text-[#222fb9]" />
                Status
              </label>
              <select
                id="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-lg focus:ring-2 focus:ring-[#222fb9] focus:border-[#222fb9] transition-all duration-200 bg-white/50 appearance-none cursor-pointer"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {/* Subject */}
            <div>
              <label
                htmlFor="subject"
                className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-7 required-field"
              >
                <FileText className="w-4 h-4 text-[#222fb9]" />
                Subject
              </label>
              <input
                type="text"
                id="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Enter subject"
                className="w-full px-3 py-2.5 rounded-lg focus:ring-2 focus:ring-[#222fb9] focus:border-[#222fb9] transition-all duration-200 bg-white/50"
                required
              />
            </div>

            {/* Media/Attachments */}
            <div>
              <label
                htmlFor="media"
                className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-8"
              >
                <FileText className="w-4 h-4 text-[#222fb9]" />
                Media/Attachments
              </label>

              {/* File Input */}
              <input
                type="file"
                id="media"
                multiple
                accept=".pdf,.xlsx,.xls,.jpg,.jpeg,.png,.doc,.docx,.txt"
                onChange={handleFileSelect}
                className="hidden"
              />

              {/* Custom File Upload Area */}
              <div className="space-y-3">
                <div
                  onClick={() => document.getElementById("media").click()}
                  className="w-full p-4 border-2 border-dashed border-[#222fb9]/30 rounded-lg hover:border-[#222fb9] hover:bg-[#222fb9]/5 transition-all duration-200 cursor-pointer"
                >
                  <div className="text-center">
                    <FileText className="w-8 h-8 text-[#222fb9]/60 mx-auto mb-2" />
                    <p className="text-sm font-medium text-[#222fb9]">
                      Click to upload files
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Drag & drop files here or click to browse
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      PDF, Excel, Images, Documents (Max: 10MB per file)
                    </p>
                  </div>
                </div>

                {/* Selected Files with Preview */}
                {formData.media && formData.media.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-gray-700">
                      Selected Files:
                    </p>
                    {formData.media.split(", ").map((fileName, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-white rounded-lg"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">
                            {getFileIcon(fileName)}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-gray-800 truncate max-w-xs">
                              {fileName}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(fileName)}
                          className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Column 3: Description & Submit */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-3"></div>

            {/* Description */}
            <div className="flex-1">
              <label
                htmlFor="description"
                className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2 required-field"
              >
                <MessageSquare className="w-4 h-4 text-[#222fb9]" />
                Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Please provide a detailed description of the issue..."
                rows="8"
                className="w-full px-3 py-2.5 rounded-lg focus:ring-2 focus:ring-[#222fb9] focus:border-[#222fb9] transition-all duration-200 bg-white/50 resize-vertical"
                required
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={`
                  w-full
                  relative group
                  ${
                    isSubmitting
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-[#222fb9] hover:bg-[#1a2399]"
                  } 
                  text-white px-8 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 
                  transition-all duration-200 shadow-md hover:shadow-lg
                `}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Ticket</span>
                  </>
                )}
              </button>
            </div>

            {/* Required fields note */}
            <div className="text-center text-xs text-gray-500">
              <p>
                Fields marked with{" "}
                <span className="text-red-600 font-bold">*</span> are required
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackPage;
