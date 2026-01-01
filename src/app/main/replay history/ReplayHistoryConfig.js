import i18next from "i18next";
import React from "react";

import ReplayHistory from "./ReplayHistory";

const ReplayHistoryConfig = {
  settings: {
    layout: {
      config: {},
    },
  },
  routes: [
    {
      path: "/apps/replayHistory",
      // component:  React.lazy(() => import('./ReplayHistory'))
      element: <ReplayHistory />,
    },
  ],
};

export default ReplayHistoryConfig;

