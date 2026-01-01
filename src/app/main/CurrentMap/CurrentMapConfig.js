import React from 'react';

const CurrentMap = React.lazy(() => import('./CurrentMap'))


const CurrentMapConfig = {
    settings: {
        layout: {
            config: {}
        }
    },
    routes: [
        {
            path: '/apps/currentMapNew',
            element: <CurrentMap />
        }
    ]
};

export default CurrentMapConfig;


