import React from 'react';

const Citation = React.lazy(() => import('./Citation'))


const CitationConfig = {
    settings: {
        layout: {
            config: {}
        }
    },
    routes: [
        {
            path: '/apps/citation',
            element: <Citation />
        }
    ]
};

export default CitationConfig;