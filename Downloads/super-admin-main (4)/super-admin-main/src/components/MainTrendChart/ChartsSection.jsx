import React, { memo, useMemo, useState } from "react";
import Chart from "react-apexcharts";
import { prepareChartDataFromApi } from "./utils/chartUtils";

const DayChartArea = ({ dayChart, showDayChart }) => {
  return (
    <div className="flex-1 p-2 min-w-0">
      <div className="h-36 min-w-0">
        {showDayChart && dayChart && dayChart.series[0]?.data?.length > 0 ? (
          <Chart
            series={dayChart.series}
            options={dayChart.options}
            type="line"
            height="100%"
            width="100%"
          />
        ) : showDayChart ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-xs">
            No Data
          </div>
        ) : null}
      </div>
    </div>
  );
};

const HourChartArea = ({ hourChart }) => {
  return (
    <div className="flex-1 p-2 min-w-0 ">
      <div className="h-36 min-w-0">
        {hourChart && hourChart.series[0]?.data?.length > 0 ? (
          <Chart
            series={hourChart.series}
            options={hourChart.options}
            type="line"
            height="100%"
            width="100%"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 text-xs">
            No Data
          </div>
        )}
      </div>
    </div>
  );
};

const ChartRow = memo(({
  title,
  dayChart,
  hourChart,
  showDayChart,
  isCallMetric,
  globalCallFilter,
  onCallFilterChange,
}) => {
  const [rowFilter, setRowFilter] = useState(globalCallFilter || "both");

  React.useEffect(() => {
    setRowFilter(globalCallFilter || "both");
  }, [globalCallFilter]);

  const handleFilterChange = (val) => {
    setRowFilter(val);
    if (onCallFilterChange) onCallFilterChange(val);
  };

  // Dynamic title based on filter for calls
  const getDynamicTitle = () => {
    if (!isCallMetric) return title;
    
    switch (rowFilter) {
      case "enquiry":
        return "Enquiry Calls";
      case "cold":
        return "Cold Calls";
      case "both":
      default:
        return "All Calls";
    }
  };

  const displayTitle = getDynamicTitle();

  return (
    <>
      {/* Mobile Layout */}
      <div className="flex flex-col border-b border-gray-200 last:border-b-0 lg:hidden">
        <div className="w-full bg-gray-50 border-b border-gray-200 grid grid-cols-3 items-center py-1 px-3">
          {/* LEFT EMPTY (Center balance ke liye) */}
          <div></div>

          {/* ⭐ CENTERED TITLE ⭐ */}
          <h3 className="text-sm font-semibold text-gray-900 whitespace-nowrap tracking-tight text-center">
            {displayTitle}
          </h3>

          {/* ⭐ RIGHT DROPDOWN ⭐ */}
          <div className="flex justify-end">
            {isCallMetric && (
              <select
                value={rowFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="text-xs text-white bg-[#222fb9] rounded-md px-2 py-1 font-medium shadow-sm cursor-pointer focus:outline-none transition"
              >
                <option className="bg-white text-black" value="both">Both</option>
                <option className="bg-white text-black" value="enquiry">Enquiry</option>
                <option className="bg-white text-black" value="cold">Cold</option>
              </select>
            )}
          </div>
        </div>

        {/* 🔥 MOBILE: DAY LEVEL - SAME HEIGHT AS HOUR LEVEL */}
        {showDayChart && (
          <div className="w-full p-1 min-w-0 border-b border-gray-200">
            <div className="text-center mb-1">
              <span className="text-xs font-medium text-gray-600">Day Level</span>
            </div>
            <div className="h-36 min-w-0">
              {dayChart && dayChart.series[0]?.data?.length > 0 ? (
                <Chart
                  series={dayChart.series}
                  options={dayChart.options}
                  type="line"
                  height="100%"
                  width="100%"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 text-xs">
                  No Data
                </div>
              )}
            </div>
          </div>
        )}

        {/* 🔥 MOBILE: HOUR LEVEL - SAME HEIGHT AS DAY LEVEL */}
        <div className="w-full p-1 min-w-0">
          <div className="text-center mb-1">
            <span className="text-xs font-medium text-gray-600">Hour Level</span>
          </div>
          <div className="h-36 min-w-0">
            {hourChart && hourChart.series[0]?.data?.length > 0 ? (
              <Chart
                series={hourChart.series}
                options={hourChart.options}
                type="line"
                height="100%"
                width="100%"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-xs">
                No Data
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:flex border-b border-gray-200 last:border-b-0">
        <div className="w-10 bg-gray-50 border-r border-gray-200 flex items-center justify-center py-1 flex-shrink-0 relative">
          <h3 className="text-sm font-semibold px-1 text-gray-900 -rotate-90 whitespace-nowrap transform origin-center tracking-tight">
            {displayTitle}
          </h3>
        </div>

        {/* 🔥 DESKTOP: BOTH CHARTS SAME HEIGHT AND ALIGNMENT */}
        <div className="flex-1 flex divide-x divide-gray-200 min-w-0">
          {showDayChart && (
            <DayChartArea dayChart={dayChart} showDayChart={showDayChart} />
          )}
          
          <HourChartArea hourChart={hourChart} />
        </div>
      </div>
    </>
  );
});

ChartRow.displayName = "ChartRow";

const ChartsSection = ({
  apiData,
  selectedDateFilter,
  selectedDealers,
  refreshTrigger,
}) => {
  const showDayChart = selectedDateFilter !== "DAY" && selectedDateFilter !== "YESTERDAY";
  const [globalCallFilter, setGlobalCallFilter] = useState("both");

  // Prepare charts memoized
  const chartsData = useMemo(() => {
    if (!apiData) {
      return {
        leads: { day: null, hour: null },
        testDrives: { day: null, hour: null },
        followups: { day: null, hour: null },
        calls: { day: null, hour: null },
      };
    }

    // For non-call metrics, use the utility function directly
    const leads = prepareChartDataFromApi(apiData, "leads");
    const testDrives = prepareChartDataFromApi(apiData, "testDrives");
    const followups = prepareChartDataFromApi(apiData, "followups");
    
    // For calls, use the utility function with the current filter
    const calls = prepareChartDataFromApi(apiData, "calls", globalCallFilter);

    return { leads, testDrives, followups, calls };
  }, [apiData, selectedDealers, refreshTrigger, selectedDateFilter, globalCallFilter]);

  const { leads, testDrives, followups, calls } = chartsData;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mb-0">
      {/* Desktop Header */}
      <div className="hidden lg:flex border-b border-gray-200 bg-gray-50">
        <div className="w-10 border-r border-gray-200 flex-shrink-0"></div>
        <div className="flex-1 flex divide-x divide-gray-200 min-w-0">
          {showDayChart && (
            <div className="flex-1 text-center py-1 min-w-0">
              <span className="text-xs font-medium text-gray-600">Day Level</span>
            </div>
          )}
          <div className="flex-1 text-center py-1 min-w-0">
            <span className="text-xs font-medium text-gray-600">Hour Level</span>
          </div>
        </div>
      </div>

      {/* Charts Rows */}
      <div className="divide-y divide-gray-200">
        <ChartRow
          title="Leads"
          dayChart={leads?.day}
          hourChart={leads?.hour}
          showDayChart={showDayChart}
          isCallMetric={false}
        />

        <ChartRow
          title="Test Drive"
          dayChart={testDrives?.day}
          hourChart={testDrives?.hour}
          showDayChart={showDayChart}
          isCallMetric={false}
        />

        <ChartRow
          title="Follow-ups"
          dayChart={followups?.day}
          hourChart={followups?.hour}
          showDayChart={showDayChart}
          isCallMetric={false}
        />

        {/* ⭐ DESKTOP-ONLY HEADER ROW ⭐ */}
        <div className="hidden lg:grid grid-cols-3 items-center px-4 py-1 bg-gray-100 border-y border-gray-300">
          {/* LEFT SIDE EMPTY TO BALANCE DROPDOWN WIDTH */}
          <div></div>

          {/* ⭐ CENTER TITLE ⭐ */}
          <h3 className="text-sm font-semibold text-gray-700 tracking-tight text-center">
            {globalCallFilter === "both"
              ? "All Calls"
              : globalCallFilter === "enquiry"
              ? "Enquiry Calls"
              : "Cold Calls"}
          </h3>

          {/* ⭐ RIGHT SIDE DROPDOWN ⭐ */}
          <div className="flex justify-end">
            <select
              value={globalCallFilter}
              onChange={(e) => setGlobalCallFilter(e.target.value)}
              className="text-xs text-white bg-[#222fb9] rounded-md px-2 py-1 font-medium shadow-sm cursor-pointer focus:outline-none transition"
            >
              <option className="bg-white text-black" value="both">Both</option>
              <option className="bg-white text-black" value="enquiry">Enquiry</option>
              <option className="bg-white text-black" value="cold">Cold</option>
            </select>
          </div>
        </div>

        <ChartRow
          title="All Calls"
          dayChart={calls?.day}
          hourChart={calls?.hour}
          showDayChart={showDayChart}
          isCallMetric={true}
          globalCallFilter={globalCallFilter}
          onCallFilterChange={(val) => setGlobalCallFilter(val)}
        />
      </div>
    </div>
  );
}

export default memo(ChartsSection);