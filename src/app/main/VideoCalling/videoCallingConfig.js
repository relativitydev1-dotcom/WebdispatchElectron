import i18next from "i18next";
import React from "react";


import VideoCall from './videoCalling';

const videoCallingConfig = {
    settings: {
        layout: {
            config: {},
        },
    },
    routes: [
        {
            path: "/apps/VideoCalling",
            element: <VideoCall />,
        },
    ],
};

export default videoCallingConfig;

