import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';


const fw_8 = {
	fontWeight: '600',
	fontSize: '13px'
};
const fw_80 = {
	fontWeight: '800',
	fontSize: '15px'
}

function HistoryAlertCallInfo(props) {
	const { t } = useTranslation('languageConfig');
	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent>
				<Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
					<Grid item xs={6}>
						{/* Business Name: <span style={fw_80}>{props.value.businessName} </span> */}
						{t('businessNameLbl')}: <span style={fw_80}>{props.value.businessName} </span>
					</Grid>
					<Grid item xs={6}>
						{/* Phone: <span style={fw_8}>{props.value.phone} </span> */}
						{t('phoneLbl')}: <span style={fw_8}>{props.value.phone} </span>
					</Grid>
					<Grid item xs={6}>
						{/* Title: <span style={fw_8}>{props.value.title} </span> */}
						{t('title')}: <span style={fw_8}>{props.value.title} </span>
					</Grid>
					<Grid item xs={6}>
						{/* Contact Name: <span style={fw_8}>{props.value.contactName} </span> */}
						{t('contactNameLbl')}: <span style={fw_8}>{props.value.contactName} </span>
					</Grid>
					<Grid item xs={12}>
						{/* Warnings: <span style={fw_8}>{props.value.warnings} </span> */}
						{t('warningLbl')}: <span style={fw_8}>{props.value.warnings} </span>
					</Grid>
					<Grid item xs={12}>
						{/* Special Instructions: <span style={fw_8}>{props.value.specialInstructions} </span> */}
						{t('specialInstructionsLbl')}: <span style={fw_8}>{props.value.specialInstructions} </span>
					</Grid>
					<Grid item xs={12}>
						{/* Notice: <span style={fw_8}>{props.value.notice} </span> */}
						{t('noticeLbl')}: <span style={fw_8}>{props.value.notice} </span>
					</Grid>
					<Grid item xs={12}>
						{/* Fire Presets: <span style={fw_8}>{props.value.firePresets} </span> */}
						{t('firePresetsLbl')}: <span style={fw_8}>{props.value.firePresets} </span>
					</Grid>
					<Grid item xs={12}>
						{/* Directions: <span style={fw_8}>{props.value.directions} </span> */}
						{t('directionsLbl')}: <span style={fw_8}>{props.value.directions} </span>
					</Grid>
				</Grid>
			</CardContent>
		</Card>
	</div>
}

export default HistoryAlertCallInfo;