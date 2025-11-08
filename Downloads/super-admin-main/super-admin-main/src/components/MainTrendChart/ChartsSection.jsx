import React, { memo, useMemo } from "react";
import Chart from "react-apexcharts";
import { prepareSimpleChartData } from "./utils/chartUtils";

// Memoized chart row to prevent unnecessary re-renders
const ChartRow = memo(({ title, dayChart, hourChart, showDayChart }) => {
  console.log(`Rendering ${title} chart`);

  return (
    <div className="flex border-b border-gray-200 last:border-b-0">
      {/* Title Section */}
      <div className="w-8 bg-gray-50 border-r border-gray-200 flex items-center justify-center py-5 flex-shrink-0">
        <h3 className="text-sm font-semibold text-gray-900 -rotate-90 whitespace-nowrap transform origin-center tracking-tight">
          {title}
        </h3>
      </div>

      {/* Charts Section */}
      <div className="flex-1 flex divide-x divide-gray-200 min-w-0">
        {/* Day Level Chart */}
        {showDayChart && (
          <div className="flex-1 p-4 min-w-0">
            <div className="h-32 min-w-0">
              {dayChart ? (
                <div className="w-full h-full min-w-0 overflow-hidden">
                  <Chart
                    series={dayChart.series}
                    options={dayChart.options}
                    type="line"
                    height="100%"
                    width="100%"
                    key={`${title}-day-${dayChart.series[0]?.data?.join("-")}`}
                  />
                </div>
              ) : (
                <NoDataPlaceholder />
              )}
            </div>
          </div>
        )}

        {/* Hour Level Chart */}
        <div className="flex-1 p-4 min-w-0">
          <div className="h-32 min-w-0">
            {hourChart ? (
              <div className="w-full h-full min-w-0 overflow-hidden">
                <Chart
                  series={hourChart.series}
                  options={hourChart.options}
                  type="line"
                  height="100%"
                  width="100%"
                  key={`${title}-hour-${hourChart.series[0]?.data?.join("-")}`}
                />
              </div>
            ) : (
              <NoDataPlaceholder />
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

ChartRow.displayName = "ChartRow";

// Memoized no data component
const NoDataPlaceholder = memo(() => (
  <div className="flex flex-col items-center justify-center h-full text-gray-400">
    <svg
      className="w-4 h-4 mb-2"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
    <span className="text-xs">No Data</span>
  </div>
));

NoDataPlaceholder.displayName = "NoDataPlaceholder";

// Main ChartsSection component
const ChartsSection = ({
  apiData,
  selectedDateFilter,
  selectedDealers,
  refreshTrigger,
}) => {
  const showDayChart =
    selectedDateFilter !== "DAY" && selectedDateFilter !== "YESTERDAY";

  const chartsData = useMemo(() => {
    console.log("🎯 Preparing chart data with dealer filter:", {
      selectedDealers,
      hasApiData: !!apiData,
      hasChartData: !!(apiData?.left && apiData?.right),
    });

    if (!apiData || !apiData.left || !apiData.right) {
      console.log("❌ No API data available for charts");
      return {
        leads: { day: null, hour: null },
        testDrives: { day: null, hour: null },
        followups: { day: null, hour: null },
        enquiryCalls: { day: null, hour: null },
      };
    }

    // Debug actual data
    console.log("📊 ACTUAL CHART DATA FROM API (FILTERED):", {
      leads: apiData.left.leads?.map((item) => ({
        label: item.label,
        count: item.count,
      })),
      testDrives: apiData.left.testDrives?.map((item) => ({
        label: item.label,
        count: item.count,
      })),
      followups: apiData.left.followups?.map((item) => ({
        label: item.label,
        count: item.count,
      })),
      enquiryCalls: apiData.left.enquiryCalls?.map((item) => ({
        label: item.label,
        count: item.count,
      })),
    });

    const chartData = {
      leads: prepareSimpleChartData(apiData, "leads"),
      testDrives: prepareSimpleChartData(apiData, "testDrives"),
      followups: prepareSimpleChartData(apiData, "followups"),
      enquiryCalls: prepareSimpleChartData(apiData, "enquiryCalls"),
    };

    console.log("✅ FINAL Chart data prepared:", {
      leadsData: chartData.leads?.hour?.series?.[0]?.data,
      followupsData: chartData.followups?.hour?.series?.[0]?.data,
      testDrivesData: chartData.testDrives?.hour?.series?.[0]?.data,
      enquiryCallsData: chartData.enquiryCalls?.hour?.series?.[0]?.data,
    });

    return chartData;
  }, [apiData, selectedDealers, refreshTrigger, selectedDateFilter]);

  const { leads, testDrives, followups, enquiryCalls } = chartsData;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mb-0">
      {/* Charts Level Header */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        <div className="w-8 border-r border-gray-200 flex-shrink-0"></div>
        <div className="flex-1 flex divide-x divide-gray-200 min-w-0">
          {showDayChart && (
            <div className="flex-1 text-center py-2 min-w-0">
              <span className="text-sm font-medium text-gray-700">
                Day Level
              </span>
            </div>
          )}
          <div className="flex-1 text-center py-0.5 min-w-0">
            <span className="text-sm font-medium text-gray-700">
              Hour Level
            </span>
          </div>
        </div>
      </div>

      {/* Charts Rows */}
      <div className="divide-y divide-gray-200">
        <ChartRow
          title="Leads"
          dayChart={leads.day}
          hourChart={leads.hour}
          showDayChart={showDayChart}
        />
        <ChartRow
          title="Test Drive"
          dayChart={testDrives.day}
          hourChart={testDrives.hour}
          showDayChart={showDayChart}
        />
        <ChartRow
          title="Follow-ups"
          dayChart={followups.day}
          hourChart={followups.hour}
          showDayChart={showDayChart}
        />
        <ChartRow
          title="Enquiry Calls"
          dayChart={enquiryCalls.day}
          hourChart={enquiryCalls.hour}
          showDayChart={showDayChart}
        />
      </div>
    </div>
  );
};

export default memo(ChartsSection);
