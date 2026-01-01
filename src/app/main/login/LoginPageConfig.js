import React from 'react';
import Loginpage from './LoginPage'

const LoginPageConfig = {
	settings: {
		layout: {
			config: {
				navbar: {
					display: false
				},
				toolbar: {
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
			path: '/auth/login',
			element: <Loginpage />,
		}
	]
};

export default LoginPageConfig;
