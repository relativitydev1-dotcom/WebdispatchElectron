import React, { forwardRef, useRef, useImperativeHandle, useState, useEffect } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import { isEmptyOrNull, checkNcicSession, ncicLogin, ncicLoginNew } from '../utils/utils';
import { makeStyles } from '@mui/styles';
import { useTranslation } from 'react-i18next';
import { queryGunSearch, setNCICGunSearchSucees } from "../store/personSlice";
import { useDispatch } from 'react-redux';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useSelector } from 'react-redux';
import Icon from '@mui/material/Icon';
import './dialogStyle.css';
import { Controller, useForm } from 'react-hook-form';
import { TextField } from '@mui/material';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import AddNcicToken from './AddNcicToken';
import { dispatchLoader, dispatchLoaderFalse, showNcicFailMessage, showNcicSuccessMessage } from '../store/dispatchCallSlice';
import CommonAutoComplete, { handleKeyDown } from '../SharedComponents/CommonAutoComplete/CommonAutoComplete';
import ChangeNcicPasswordDialog from './ChangeNcicPasswordDialog';

const useStyles = makeStyles(theme => ({
	formControl: {
		minWidth: 120,
		width: '100%'
	},
	selectEmpty: {
		marginTop: theme.spacing(2)
	},
	paperHeight: {
		maxHeight: 'none',
		overflowY: 'visible',
	},
	listbox: {
		maxHeight: 230,
		overflowY: 'auto',
	},
}));

const QueryGunSearch = forwardRef((props, ref) => {
	const { t } = useTranslation('languageConfig');
	const [open, setOpen] = useState(false);
	const classes = useStyles();
	const dispatch = useDispatch();

	const user = useSelector(({ auth }) => auth.user);
	const ncicGunSearchSucess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicGunSearchSucess);
	const caliberList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.caliberList);
	const gunMakesList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.gunMakesList);

	const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
		mode: 'onChange',
	});
	const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));

	const AddNcicTokenRef = useRef();
	const formRef = useRef(null);
	const makeRef = useRef(null);
	const changePasswordDialogRef = useRef();

	const [finalData, setFinalData] = React.useState(null);
	const [ncicUserName, setNcicUserName] = React.useState(user.data.ncicUserName);
	const [ncicPassword, setNcicPassword] = React.useState(user.data.ncicPassword);
	const [token, setToken] = React.useState("");
	const [caliber, setCaliber] = React.useState(null);
	const [gunMake, setGunMake] = React.useState(null);

	const handleClickOpen = () => {
		setOpen(true);
	};

	useImperativeHandle(ref, () => ({
		openGunSearch() {
			handleClickOpen();
		}
	}));

	const handleClose = () => {
		clear();
		setOpen(false);
	};

	useEffect(() => {
		if (open) {
			setTimeout(() => {
				if (makeRef.current) {
					makeRef.current.focus();
				}
			}, 200);
		}
	}, [open, makeRef]);

	const handleReset = () => { clear(); };

	const handleCaliberChange = (event, value) => { setCaliber(value); };
	const handlesetGunMakeChange = (event, value) => { setGunMake(value); };

	async function callNcicDetails(model) {
		dispatch(dispatchLoader())
		setFinalData({
			Make: !isEmptyOrNull(gunMake) ? gunMake.FacetValue : '',
			Caliber: !isEmptyOrNull(caliber) ? caliber.FacetValue : '',
			Model: !isEmptyOrNull(model.model) ? model.model.trim() : '',
			SerialNumber: !isEmptyOrNull(model.SerialNumber) ? model.SerialNumber.trim() : '',
			SessionID: "",
			NCICNumber: "",
			AgencyCode: user.data?.defaultAgency,
			rmdUserID: currentRPSUserDetails !== null ? currentRPSUserDetails.RPSUserID.toString() : "0",
			RMDUser: currentRPSUserDetails !== null ? currentRPSUserDetails.userName : "",
		})
		handleClose()
		//------ Check NCIC sessionid
		const sessionid = localStorage.getItem("ncicSessionID") === null ? null : localStorage.getItem("ncicSessionID");

		if (sessionid === null) {
			// -------check if the NCIC device token is required before proceeding.
			if (user.data.isNCICTokenRequired) {
				// ----If the device token is required, open a dialog to enter the NCIC device token and click the OK button.
				AddNcicTokenRef.current.openNcicDialog();
			}
			else {
				// ---NCIC login without a device token.
				await ncicLoginCall(ncicPassword);
			}
		} else {
			const response = await checkNcicSession(sessionid);
			if (response.isSuccess) {
				if (response.data.SessionLoggedIn === false) {
					if (user.data.isNCICTokenRequired) {
						AddNcicTokenRef.current.openNcicDialog();
					}
					else {
						// ---NCIC login without a device token.
						await ncicLoginCall(ncicPassword);
					}
				}
				else {
					dispatch(setNCICGunSearchSucees(true));
				}
			}
		}
		dispatch(dispatchLoaderFalse());

	}

	const ncicLoginCall = async (ncicPassword, newPassword = "") => {
		const response = await ncicLoginNew(
			ncicUserName,
			ncicPassword,
			user.data,
			newPassword
		);
		if (response.isSuccess) {
			localStorage.setItem("ncicSessionID", response.data.sessionID);
			dispatch(showNcicSuccessMessage(response.data.ResponseMessage));
			dispatch(setNCICGunSearchSucees(true));
		} else {
			dispatch(showNcicFailMessage(response.data.ResponseMessage));
			dispatch(setNCICGunSearchSucees(false));
			if (response.isExpire) {
				// Open change password dialog
				await changePasswordDialogRef.current.openDialog(ncicPassword);
			}
		}
	}

	const handlePasswordChange = async (currentPassword, newPassword) => {
		// Call ncicLoginNew with the new password
		await ncicLoginCall(currentPassword, newPassword);
	};

	function onSubmit(model) {
		callNcicDetails(model);
	}


	function clear() {
		reset({
			model: "",
			SerialNumber: "",
		});
		setCaliber(null)
		setGunMake(null)
	}

	const getToken = async (token) => {
		debugger;
		setToken(token)
		//	If the user uses a security token, then the password passed to this function will be the combination of the static password and the current token code
		//Example – static password is "1234", current device token code is "123456"
		//	The password passed into the function should be "1234123456"
		const ncicPasswordWithDeviceToken = ncicPassword.concat(token.trim());
		await ncicLoginCall(ncicPasswordWithDeviceToken);
	}

	useEffect(() => {
		if (ncicGunSearchSucess && !isEmptyOrNull(finalData)) {
			const data = {
				SessionID: localStorage.getItem("ncicSessionID"),
				RPSUserID: finalData.rmdUserID,
				SessionStartDate: "",
				MessageType: 2,
				NCICAPIPasswordNew: ncicPassword,
				FromEntry: "NCICEntry",
				SearchType: 9,
				MobileWeb: "W",
				CallID: 0,
			}
			dispatch(queryGunSearch(finalData, data));
			clear();
			setToken("");
			setFinalData(null);
		}
	}, [ncicGunSearchSucess]);

	return (
		<div>
			<Dialog
				fullWidth={true}
				maxWidth="md"
				open={open}
				aria-labelledby="responsive-dialog-title"
				disableEnforceFocus
			>
				<IconButton
					onClick={handleClose}
					aria-label="show more"
					className="closeButton"
				>
					<Icon>close</Icon>
				</IconButton>

				<DialogTitle id="responsive-dialog-title">{t("queryGun")}</DialogTitle>

				<Typography className="modelContentDiv">
					<DialogContent dividers>
						<form onSubmit={handleSubmit(onSubmit)} ref={formRef} autoComplete="off">
							<Grid container spacing={1}>
								<Grid container spacing={1} className="mb-4 mt-4">
									<Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
										{/* <Controller
											name="make"
											control={control}
											render={({ field }) => (
												<TextField
													{...field}
													className="w-full"
													type="text"
													label={t('Make')}
													variant="outlined"
												/>
											)}
										/> */}
										{/* //For dropdown values uncommet after Admin api deployement on live */}
										<ErrorBoundary
											FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_GunMakeList" />} onReset={() => { }}>
											<CommonAutoComplete parentCallback={handlesetGunMakeChange} options={gunMakesList} value={gunMake}
												fieldName={t("make")} optionLabel={"Definition"} onKeyDown={handleKeyDown} ref={makeRef} />
										</ErrorBoundary>
									</Grid>

									<Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
										<Controller
											name="model"
											control={control}
											render={({ field }) => (
												<TextField
													{...field}
													className="w-full"
													type="text"
													label={t('model')}
													variant="outlined"
												/>
											)}
										/>
									</Grid>

									<Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
										{/* <Controller
											name="caliber"
											control={control}
											render={({ field }) => (
												<TextField
													{...field}
													className="w-full"
													type="text"
													label={t('Caliber')}
													variant="outlined"
												/>
											)}
										/> */}
										{/* //For dropdown values uncommet after Admin api deployement on live */}
										<ErrorBoundary
											FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_CaliberList" />} onReset={() => { }}>
											<CommonAutoComplete parentCallback={handleCaliberChange} options={caliberList} value={caliber}
												fieldName={t("caliber")} optionLabel={"Definition"} onKeyDown={handleKeyDown} />
										</ErrorBoundary>
									</Grid>

									<Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
										<Controller
											name="SerialNumber"
											control={control}
											render={({ field }) => (
												<TextField
													{...field}
													className="w-full"
													type="text"
													label={t('serialNumber')}
													variant="outlined"
												/>
											)}
										/>
									</Grid>
								</Grid>
								<Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="flex" containerjustify="flex-end"></Grid>
							</Grid>
							<DialogActions>

								<Button
									type="submit"
									color="primary"
									autoFocus
									variant="contained"
								>
									{t("search")}
								</Button>
								<Button
									autoFocus
									onClick={handleClose}
									color="primary"
									variant="contained"
								>
									{t("cancel")}
								</Button>
							</DialogActions>
						</form>
					</DialogContent>
				</Typography>
			</Dialog>
			<ErrorBoundary
				FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNcicToken" />} onReset={() => { }}>
				<AddNcicToken ref={AddNcicTokenRef} passToken={getToken} />
			</ErrorBoundary>
			<ErrorBoundary
				FallbackComponent={(props) => (
					<ErrorPage {...props} componentName="ChangeNcicPasswordDialog" />
				)}
				onReset={() => { }}
			>
				<ChangeNcicPasswordDialog
					ref={changePasswordDialogRef}
					onSave={handlePasswordChange}
					disableCurrentPassword={true}
				/>
			</ErrorBoundary>
		</div>
	);
});
export default QueryGunSearch;


