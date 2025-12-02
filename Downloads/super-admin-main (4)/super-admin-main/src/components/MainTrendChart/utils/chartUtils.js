// ================= BASE CHART OPTIONS =================

export const baseChartOptions = {
  chart: {
    height: 150,
    type: "line",
    zoom: { enabled: false },
    toolbar: { show: false },
    animations: { enabled: false },

    // ⭐ graph ke andar ka space minimum → graph maximize
    padding: {
      top: 0,
      bottom: 0,
    },
  },

  stroke: { width: 2, curve: "smooth" },

  markers: {
    size: 4,
    strokeColors: "#fff",
    strokeWidth: 2,
    hover: { size: 5 },
  },

  xaxis: {},

  yaxis: {
    labels: { style: { fontSize: "10px", colors: "#666" } },
     min: undefined,   // Apex ko force karta hai full stretch
  forceNiceScale: false,
  },

  grid: {
    show: true,
    borderColor: "#e5e7eb",
    strokeDashArray: 3,

    // ⭐ ApexCharts default 15–20px padding hota hai → remove it:
   padding: {
    bottom: -12,   // ⭐ यह hack graph ko बिलकुल नीचे तक खींच देता है
  }
  },

  tooltip: {
    enabled: true,
    shared: false,
    intersect: true,
  },

  dataLabels: {
    enabled: true,
    formatter: (val) => (val > 0 ? val.toString() : ""),
    offsetY: -10,
    background: { enabled: false },
    dropShadow: { enabled: false },
    style: {
      fontSize: "11px",
      fontWeight: "bold",
      colors: undefined,
    },
  },
};


// ================= COLORS =================

const COLORS = {
  connected: "#800080", // blue
  outgoing: "#F59E0B",  // orange
};

// Extract value safely
const extract = (x) => {
  if (x === null || x === undefined) return 0;
  if (typeof x === "number") return x;
  if (typeof x === "string") return parseFloat(x) || 0;
  return 0;
};

// ================= MAIN FUNCTION =================

export const prepareChartDataFromApi = (apiData, metric, callFilter = "both") => {
  if (!apiData) return { day: null, hour: null };

  const isCallMetric = ["calls", "enquiryCalls", "coldCalls"].includes(metric);

  // ------------------ LEFT (DAY) ------------------
  const processDayData = () => {
    if (!apiData.left) return null;

    const dealers = Object.values(apiData.left);
    if (dealers.length === 0) return null;

    // Take labels from leads (only for structure)
    let sample = null;
    for (const d of dealers) {
      if (d.leads?.length > 0) {
        sample = d.leads;
        break;
      }
    }
    if (!sample) return null;

    const labels = sample.map((x) => x.label).filter(Boolean);

    return labels.map((label) => {
      const p = { label, connected: 0, outgoing: 0, total: 0 };

      dealers.forEach((d) => {
        if (isCallMetric) {
          let c = [];
          let o = [];

          if (metric === "calls") {
            if (callFilter === "enquiry") {
              c = d.enquiryCalls?.connected || [];
              o = d.enquiryCalls?.outgoing || [];
            } else if (callFilter === "cold") {
              c = d.coldCalls?.connected || [];
              o = d.coldCalls?.outgoing || [];
            } else {
              c = [
                ...(d.enquiryCalls?.connected || []),
                ...(d.coldCalls?.connected || []),
              ];
              o = [
                ...(d.enquiryCalls?.outgoing || []),
                ...(d.coldCalls?.outgoing || []),
              ];
            }
          } else {
            c = d[metric]?.connected || [];
            o = d[metric]?.outgoing || [];
          }

          c.forEach((i) => i.label === label && (p.connected += extract(i.count)));
          o.forEach((i) => i.label === label && (p.outgoing += extract(i.count)));
        } else {
          const arr = d[metric];
          if (Array.isArray(arr)) {
            const it = arr.find((i) => i.label === label);
            if (it) p.total += extract(it.count);
          }
        }
      });

      return p;
    });
  };

  // ------------------ RIGHT (HOUR) ------------------
  const processHourData = () => {
    if (!apiData.right) return null;

    const hours = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`);
    const dealers = Object.values(apiData.right);

    return hours.map((hour) => {
      const p = { hour, connected: 0, outgoing: 0, total: 0 };

      dealers.forEach((d) => {
        if (isCallMetric) {
          let c = [];
          let o = [];

          if (metric === "calls") {
            if (callFilter === "enquiry") {
              c = d.enquiryCalls?.connected || [];
              o = d.enquiryCalls?.outgoing || [];
            } else if (callFilter === "cold") {
              c = d.coldCalls?.connected || [];
              o = d.coldCalls?.outgoing || [];
            } else {
              c = [
                ...(d.enquiryCalls?.connected || []),
                ...(d.coldCalls?.connected || []),
              ];
              o = [
                ...(d.enquiryCalls?.outgoing || []),
                ...(d.coldCalls?.outgoing || []),
              ];
            }
          } else {
            c = d[metric]?.connected || [];
            o = d[metric]?.outgoing || [];
          }

          c.forEach((i) => i.hour === hour && (p.connected += extract(i.count)));
          o.forEach((i) => i.hour === hour && (p.outgoing += extract(i.count)));
        } else {
          const arr = d[metric];
          if (Array.isArray(arr)) {
            arr.forEach((i) => i.hour === hour && (p.total += extract(i.count)));
          }
        }
      });

      return p;
    });
  };

  const day = processDayData();
  const hour = processHourData();

  // ================= CHART CONFIG =================

  const buildChartConfig = (data) => {
    if (!data) {
      return { series: [], options: { ...baseChartOptions, xaxis: { categories: [] } } };
    }

    const categories = data.map((x) => x.label || x.hour);

    // ---------- CALL METRICS ----------
    if (isCallMetric) {
      return {
        series: [
          {
            name: "Connected",
            data: data.map((x) => x.connected),
            color: COLORS.connected,
          },
          {
            name: "Outgoing",
            data: data.map((x) => x.outgoing),
            color: COLORS.outgoing,
          },
        ],

        options: {
          ...baseChartOptions,

          // 🔥 REMOVED dataLabels override - let it use default colors
          xaxis: { categories },
        },
      };
    }
    
    // ---------- NON-CALL METRICS ----------
    return {
      series: [
        {
          name: getMetricDisplayName(metric),
          data: data.map((x) => x.total),
          color: getMetricColor(metric),
        },
      ],

      options: {
        ...baseChartOptions,

        // 🔥 REMOVED dataLabels override - let it use default colors
        xaxis: { categories },
      },
    };
  };

  return {
    day: buildChartConfig(day),
    hour: buildChartConfig(hour),
  };
};

// ================= HELPERS =================

export const getMetricColor = (metric, type = "") => {
  if (metric === "calls" || metric === "enquiryCalls" || metric === "coldCalls") {
    if (type === "connected") return COLORS.connected;
    if (type === "outgoing") return COLORS.outgoing;
    return "#222fb9";
  }

  switch (metric) {
    case "leads": return "#222fb9";
    case "testDrives": return "#FFA500";
    case "followups": return "#008000";
    case "lastLogin": return "#FF0000";
    default: return "#222fb9";
  }
};

export const getMetricDisplayName = (metric) => {
  const map = {
    leads: "Leads",
    testDrives: "Test Drives",
    followups: "Follow-ups",
    calls: "All Calls",
    enquiryCalls: "Enquiry Calls",
    coldCalls: "Cold Calls",
  };
  return map[metric] || metric;
};


// chartUtils.js mein yei add karo
export const getBarColor = (metric, type = "") => {
  if (metric === "calls" || metric === "enquiryCalls" || metric === "coldCalls") {
    if (type === "connected") return "#800080";
    if (type === "outgoing") return "#F59E0B";
    return "#222fb9";
  }
  
};

export const getBarWidth = (value, max) => {
  if (!max) return 0;
  return Math.max((value / max) * 100, 2); // minimum 2%
};


// Keep same safe extractor used everywhere
const extractSafe = (obj) => {
  if (obj === null || obj === undefined) return 0;
  if (typeof obj === "number") return obj;
  if (typeof obj === "string") return parseFloat(obj) || 0;
  return 0;
};

// Export for MetricChart
export const safeRenderValue = (val) => extractSafe(val);


export const getBarColor1 = (chartTitle) => {
  const title = chartTitle?.toLowerCase() || "";
  if (title.includes("sa leads")) return "#001f5b";
  if (title.includes("test drives")) return "#ff9800";
  if (title.includes("followups")) return "#28a745";
  if (title.includes("last login")) return "#222fb9";
  if (title.includes("calls")) return "#CB4A1A";
  return "#222fb9";
};
