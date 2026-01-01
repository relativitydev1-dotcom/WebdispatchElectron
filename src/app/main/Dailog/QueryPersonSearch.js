import React, { forwardRef, useRef, useImperativeHandle, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { setNcicPersonTimer } from '../store/personSlice';
import IconButton from '@mui/material/IconButton';
import './dialogStyle.css';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import NCICPersonSearchForm from '../components/NcicPersonSearchForm/NcicPersonSearchForm';
import PersonSearchForm from '../components/PersonSearch/PersonSearch';
import { Box } from '@mui/system';
import {
	Grid, AppBar, Typography, Tabs,
	Tab, Icon,
} from "@mui/material";
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import TabPanel from '../components/TabPanel/TabPanel';

const SearchPersonDialog = forwardRef((props, ref) => {
	const { t } = useTranslation('languageConfig');

	const navbarTheme = useSelector(selectNavbarTheme);
	const user = useSelector(({ auth }) => auth.user);
	const ncicPersonTimer = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicPersonTimer);

	const [open, setOpen] = React.useState(false);
	const [isNCICUser, setIsNCICUser] = React.useState(false);
	const [searchFilter, setSearchFilter] = React.useState(1);
	const dispatch = useDispatch();

	const tab_css = {
		backgroundColor: navbarTheme.palette.secondary.main,
		color: navbarTheme.palette.primary.contrastText
	}

	const firstFieldRef = useRef();

	useEffect(() => {
		if (ncicPersonTimer) {
			dispatch(setNcicPersonTimer(false)); // Stop the timer in both cases
		}
	}, [ncicPersonTimer, dispatch]);

	useEffect(() => {
		if (user.data.ncicUserName && user.data.ncicPassword && user.data.agencyAccessRights[0].PersonSearch) {
			setIsNCICUser(true);
			setSearchFilter(1);
		} else {
			setIsNCICUser(false);
			setSearchFilter(0);
		}
	}, [user]);

	useEffect(() => {
		if (open) {
			setTimeout(() => {
				if (firstFieldRef.current) {
					firstFieldRef.current.focus();
				}
			}, 200);
		}
	}, [open, firstFieldRef]);

	const handleCancel = () => {
		setOpen(false);
	};

	const handleClickOpen1 = () => {
		setOpen(true);
	};

	useImperativeHandle(ref, () => ({
		handleClickOpen() {
			handleClickOpen1();
		}
	}));

	const handleSearchChange = (event, newValue) => {
		setSearchFilter(newValue);
	};

	return (
		<Dialog
			fullWidth={true}
			maxWidth="md"
			open={open}
			aria-labelledby="responsive-dialog-title"
			disableEnforceFocus
		>
			<DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
				{t("personSearch")}
				<IconButton onClick={handleCancel} aria-label="close" >
					<Icon>close</Icon>
				</IconButton>
			</DialogTitle>
			<DialogContent dividers>
				<Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
					<AppBar position="static">
						<Tabs
							style={tab_css}
							value={searchFilter}
							onChange={handleSearchChange}
							variant="scrollable"
							scrollButtons="auto"
							aria-label="scrollable auto tabs exampleTab"
							id="searchTab"
							className="searchTab"
							indicatorColor="primary"
							textColor="primary"
						>
							<Tab style={{ color: navbarTheme.palette.primary.contrastText }} label={t("localPersonSearch")} wrapped {...a11yProps(0)} />
							{isNCICUser && <Tab style={{ color: navbarTheme.palette.primary.contrastText }} label={t("ncicPersonSearch")} wrapped {...a11yProps(1)} />}
						</Tabs>
					</AppBar>
				</Grid>

				{/* Local Person Search Form or Permission Denied */}

				<TabPanel value={searchFilter} index={0} >
					<Box
						component="fieldset"
						sx={{
							border: "1px solid #ccc",
							padding: 2,
							borderRadius: "5px",
							marginBottom: 1,
						}}
					>

						<ErrorBoundary
							FallbackComponent={(props) => (
								<ErrorPage {...props} componentName="PersonSearchForm" />
							)}
							onReset={() => { }}
						>
							<PersonSearchForm handleCancel={handleCancel} />
						</ErrorBoundary>

					</Box>
				</TabPanel>

				{/* NCIC Search Form or Permission Denied */}

				{isNCICUser &&
					<TabPanel value={searchFilter} index={1} >
						<Box
							component="fieldset"
							sx={{
								border: "1px solid #ccc",
								padding: 2,
								borderRadius: "5px",
								marginBottom: 1,
							}}
						>
							{isNCICUser ? (
								<ErrorBoundary
									FallbackComponent={(props) => (
										<ErrorPage {...props} componentName="NCICPersonSearchForm" />
									)}
									onReset={() => { }}
								>
									<NCICPersonSearchForm
										callId={0}
										incidentId={""}
										handleCancel={handleCancel}
									/>
								</ErrorBoundary>
							) : (
								<Typography color="error">
									{t("youDoNotHavePermissionForNCICSearch")}
								</Typography>
							)}
						</Box>
					</TabPanel>
				}

			</DialogContent>
		</Dialog>
	);
});

function a11yProps(index) {
	return {
		id: `scrollable-auto-tab-${index}`,
		"aria-controls": `scrollable-auto-tabpanel-${index}`,
	};
}

export default SearchPersonDialog;