import i18next from "i18next";
import React from "react";

import Watches from './Watches';

const WatchesConfig = {
  settings: {
    layout: {
      config: {},
    },
  },
  routes: [
    {
      path: "/apps/watches",
      element: <Watches />,
    },
  ],
};

export default WatchesConfig;

