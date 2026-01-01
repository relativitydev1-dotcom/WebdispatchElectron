
import { makeStyles } from '@mui/styles';
import { motion } from 'framer-motion';
import { darken } from '@mui/material/styles';
import clsx from 'clsx';
import React from 'react';
import { Grid, Card, CardContent, Typography } from '@mui/material';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import history from '@history';
import NCICAuthentication from '../components/NCICAuthentication/NCICAuthentication';

const useStyles = makeStyles(theme => ({
	root: {
		background: `linear-gradient(to left, ${theme.palette.primary.dark} 0%, ${darken(
			theme.palette.primary.dark,
			0.5
		)} 100%)`,
		color: theme.palette.primary.contrastText,
	},
	leftSection: {},
	rightSection: {
		background: `linear-gradient(to right, ${theme.palette.primary.dark} 0%, ${darken(
			theme.palette.primary.dark,
			0.5
		)} 100%)`,
		color: theme.palette.primary.contrastText
	}
}));

function NCICAuth() {

	let ncicdata = JSON.parse(localStorage.getItem('NCICUserDetails'));
	if (ncicdata === null) {
		history.push('/auth/login');
	}
	const classes = useStyles();
	return (
		<div
			className={clsx(
				classes.root,
				'flex flex-col flex-auto items-center justify-center flex-shrink-0 p-16 md:p-24'
			)}
		>
			<motion.div animation="transition.expandIn">
				<div className="flex w-full max-w-400 md:max-w-3xl rounded-12 shadow-2xl overflow-hidden">

					<div
						className={clsx(classes.rightSection, 'hidden md:flex flex-1 items-center justify-center p-64')}
					>
						<div className="max-w-320">
							<motion.div animation="transition.slideUpIn" delay={400}>
								<Typography variant="h4" color="inherit" className="font-800" sx={{ fontSize: 25 }}>
									{/* Your RPS credentials are invalid. Please enter valid RPS credentials. */}
									Enter your <br />
									NCIC Credentials!
									{/* {ncicdata === null ? "" : ncicdata.ncicMessage} */}
								</Typography>
							</motion.div>
						</div>
					</div>
					<Card
						className={clsx(
							classes.leftSection,
							'flex flex-col max-w-sm items-center justify-center shadow-0'
						)}
						square
					>
						<CardContent className="flex flex-col items-center justify-center w-full py-96">
							<ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="NCICAuthentication" />} onReset={() => { }}>
								<NCICAuthentication isLink={true}></NCICAuthentication>
							</ErrorBoundary>
						</CardContent>
					</Card>

				</div>
			</motion.div>
		</div>
	);
}

export default NCICAuth;

