import React from 'react';

const RelativityAdmin = React.lazy(() => import('./relativityAdmin'))

/**
 * Lazy load RelativityAdmin
 */
const RelativityAdminConfig = {
    settings: {
        layout: {
            config: {}
        }
    },
    routes: [
        {
            path: '/relativityAdmin',
            element: <RelativityAdmin />
        }
    ]
};

export default RelativityAdminConfig;


