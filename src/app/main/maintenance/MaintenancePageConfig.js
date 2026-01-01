import React from "react";

const MaintenancePage = React.lazy(() => import("./MaintenancePage"));
const MaintenancePageConfig = {
  settings: {
    layout: {
      config: {},
    },
  },
  routes: [
    {
      path: "/pages/maintenance",
      element: <MaintenancePage />,
    },
  ],
};

export default MaintenancePageConfig;
