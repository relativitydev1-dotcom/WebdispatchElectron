import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import moment from 'moment';


const fw_8 = {
	fontWeight: '600',
	fontSize: '13px'
};
const fw_80 = {
	fontWeight: '800',
	fontSize: '15px'
}


function DispatchIncidentsInfo(props) {
	const { t } = useTranslation('languageConfig');
	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent>
				<Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
					<Grid item xs={6}>
						{/* Agency */}
						{t('dispatchIncidentAgencyLbl')}:	<span style={fw_80}>{props.value.agency} </span>
					</Grid>
					<Grid item xs={6}>
						{/* Reporting Officer */}
						{t('dispatchIncidentReportingOfficerLbl')}: <span style={fw_80}>{props.value.reportingOfficer} </span>
					</Grid>
				</Grid>
			</CardContent>
		</Card>
	</div>
}
export default DispatchIncidentsInfo;
