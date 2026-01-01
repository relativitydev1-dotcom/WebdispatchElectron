import React from 'react';

const RPSChangePassword = React.lazy(() => import('./RPSChangePassword'))

const RPSChangePasswordConfig = {
	settings: {
		layout: {
			config: {
				navbar: {
					display: false
				},
				
				footer: {
					display: false
				},
				leftSidePanel: {
					display: false
				},
				rightSidePanel: {
					display: false
				}
			}
		}
	},
	
	routes: [
		{
			path: '/auth/RpsChangePassword',
			element : <RPSChangePassword />
		}
	]
};

export default RPSChangePasswordConfig;
