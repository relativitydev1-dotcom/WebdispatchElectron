import React from "react";
//const IncidentsGrid = React.lazy(() => import("./IncidentsGrid/IncidentsGrid"));
const Incident = React.lazy(() => import("./Incident"));
const IncidentSelected = React.lazy(() => import("./IncidentSelected"));

const IncidentConfig = {
  settings: {
    layout: {
      config: {},
    },
  },
  routes: [
    {
      path: "/apps/incident",
      element: <Incident />,
    },
    {
      path: "/apps/incident/selected",
      element: <IncidentSelected />,
    },
  ],
};

export default IncidentConfig;
