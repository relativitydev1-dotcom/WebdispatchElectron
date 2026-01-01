import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';



const fw_80 = {
	fontWeight: '700',
	fontSize: '15px'
}


const fw_8 = {
	fontWeight: '600',
	fontSize: '13px'
};

const fw_3 = {
	fontWeight: '500',
	fontSize: '11px'
};

const fw_1 = {
	fontWeight: '400',
	fontSize: '10px'
}

const fw_2 = {
	fontWeight: '500',
	fontSize: '11px'
}



function AssociatedVehicle(props) {
	const { t } = useTranslation('languageConfig');
	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent>
				<Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
					<Grid item xs={6} style={window.innerWidth > 1280 ? fw_1 : fw_2}>
						{t('tagNumberLbl')}: <span style={window.innerWidth > 1280 ? fw_8 : fw_80}>{props.value.tagNumber} </span>
					</Grid>
					<Grid item xs={6} style={window.innerWidth > 1280 ? fw_1 : fw_2}>
						{t('styleLbl')}: <span style={window.innerWidth > 1280 ? fw_3 : fw_80}>{props.value.style} </span>
					</Grid>
					<Grid item xs={6} style={window.innerWidth > 1280 ? fw_1 : fw_2}>
						{t('tagStateLbl')}: <span style={window.innerWidth > 1280 ? fw_3 : fw_8}>{props.value.tagState} </span>
					</Grid>
					<Grid item xs={6} style={window.innerWidth > 1280 ? fw_1 : fw_2}>
						{t('make')}: <span style={window.innerWidth > 1280 ? fw_3 : fw_8}>{props.value.make} </span>
					</Grid>
					<Grid item xs={6} style={window.innerWidth > 1280 ? fw_1 : fw_2}>
						{t('modelLbl')}: <span style={window.innerWidth > 1280 ? fw_3 : fw_8}>{props.value.model} </span>
					</Grid>
					<Grid item xs={6} style={window.innerWidth > 1280 ? fw_1 : fw_2}>
						{t('modelYearLbl')}: <span style={window.innerWidth > 1280 ? fw_3 : fw_8}>{props.value.modelYear} </span>
					</Grid>
					<Grid item xs={6} style={window.innerWidth > 1280 ? fw_1 : fw_2}>
						{t('color1Lbl')}: <span style={window.innerWidth > 1280 ? fw_3 : fw_8}>{props.value.color1} </span>
					</Grid>
					<Grid item xs={6} style={window.innerWidth > 1280 ? fw_1 : fw_2}>
						{t('color2Lbl')}: <span style={window.innerWidth > 1280 ? fw_3 : fw_8}>{props.value.color2} </span>
					</Grid>
					<Grid item xs={12} style={window.innerWidth > 1280 ? fw_1 : fw_2}>
						{t('vinLbl')}: <span style={window.innerWidth > 1280 ? fw_3 : fw_8}>{props.value.vin} </span>
					</Grid>
				</Grid>
			</CardContent>
		</Card>
	</div>
}

export default AssociatedVehicle;