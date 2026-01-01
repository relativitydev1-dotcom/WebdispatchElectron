import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import { Info } from '@mui/icons-material';
import { Tooltip } from '@mui/material';
import { GetPersonAlerts } from '../../store/personSlice';
import { ErrorBoundary } from 'react-error-boundary';
import PersonAlerts from '../../Dailog/PersonAlerts';
import ErrorPage from '../../SharedComponents/ErrorPage/ErrorPage';
import { useDispatch, useSelector } from 'react-redux';
import { Autocomplete, Button, } from "@mui/material";

const fw_8 = {
	fontWeight: '700',
	fontSize: '12px'
};
const fw_80 = {
	fontWeight: '700',
	fontSize: '15px'
}

const fw_3 = {
	fontWeight: '500',
	fontSize: '13px'
};

const fw_1 = {
	fontWeight: '500',
	fontSize: '10px'
}

const fw_2 = {
	fontWeight: '600',
	fontSize: '11px'
}

function AssociatedPerson(props) {
	const { t } = useTranslation('languageConfig');
	const dispatch = useDispatch();
	const personAlertsRef = useRef(null);
	const user = useSelector(({ auth }) => auth.user);

	const handleInfo = () => {
		const fullName = props.value.personName || "";
		const [lastName = "", firstName = ""] = fullName.split(",").map(s => s.trim());

		const sexMap = {
			Male: "M",
			Female: "F",
		};

		const payload = {
			firstname: firstName,
			middlename: props.value.mName || "", // if available
			lastname: lastName,
			dob: props.value.dob || "",
			sex: sexMap[props.value.sex] || "U",
			dlNumber: props.value.dlNumber || "",
			dlState: props.value.dlState || "",
			ssn: props.value.ssn || "",
		};

		dispatch(GetPersonAlerts(payload));
		personAlertsRef.current.openPersonAlerts();
	};

	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
					<Grid container spacing={1} style={{ fontSize: '1.15rem', flex: 1 }}>
						<Grid item xs={6} style={window.innerWidth <= 1280 ? fw_1 : fw_8}>
							<span>{props.value.association}</span>
						</Grid>
						<Grid item xs={6} style={window.innerWidth <= 1280 ? fw_1 : fw_8}>
							<span style={window.innerWidth <= 1280 ? fw_8 : fw_80}>{props.value.personName}</span>
						</Grid>
						<Grid item xs={6} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
							{t('callPersonRightSideDobLbl')}:
							{props.value.dob !== "" ? (
								<span style={window.innerWidth <= 1280 ? fw_3 : fw_8}>
									{new Date(props.value.dob).toLocaleDateString()}
								</span>
							) : (
								<span style={window.innerWidth <= 1280 ? fw_3 : fw_8}>{props.value.dob}</span>
							)}
						</Grid>
						<Grid item xs={6} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
							{t('callPersonRightSideGenderLbl')}:
							<span style={window.innerWidth <= 1280 ? fw_3 : fw_8}>{props.value.sex}</span>
						</Grid>
						<Grid item xs={6} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
							{t('callPersonRightSideRaceLbl')}:
							<span style={window.innerWidth <= 1280 ? fw_3 : fw_8}>{props.value.race}</span>
						</Grid>
						<Grid item xs={6} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
							{t('callPersonRightSideArrestedLbl')}:
							<span style={window.innerWidth <= 1280 ? fw_3 : fw_8}>{props.value.arrested}</span>
						</Grid>
					</Grid>
					{user?.showPersonAlert &&
						<Button
							autoFocus
							onClick={handleInfo}
							color="primary"
							variant="contained"
							className="m-2"
						>
							{t("Alert")}
						</Button>
					}
				</div>
			</CardContent>
		</Card>
		<ErrorBoundary
			FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNcicToken" />} onReset={() => { }}>
			<PersonAlerts ref={personAlertsRef} />
		</ErrorBoundary>
	</div>
}

export default AssociatedPerson;

