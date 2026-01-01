import i18next from "i18next";
import React from "react";


/**
 * Lazy load MapReplay
 */

 const MySchedule= React.lazy(() => import('./MySchedule'))


const MyScheduleConfig = {
    settings: {
        layout: {
            config: {}
        }
    },
    routes: [
        {
            path: '/apps/mySchedule',
            element: <MySchedule />
        }
    ]
};

export default MyScheduleConfig;


