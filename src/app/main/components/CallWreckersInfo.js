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


function CallWreckersInfo(props) {
	const { t } = useTranslation('languageConfig');
	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent>
				<Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
					<Grid item xs={6}>
						<span style={fw_80}>{props.value.wreckerName} </span>
					</Grid>
					<Grid item xs={6}>
						{props.value.dispatchDateTime !== ""
							? (
								<span style={fw_8}>
									{moment(new Date(props.value.dispatchDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
								</span>
							)
							: <span style={fw_8}>{props.value.dispatchDateTime} </span>
						}
					</Grid>
					<Grid item xs={6}>
						{/* Phone 1<span style={fw_8}>{props.value.phone1} </span> */}
						{t('callWreckersPhone1Lbl')}<span style={fw_8}>{props.value.phone1} </span>

					</Grid>
					<Grid item xs={6}>
						{/* Phone 2<span style={fw_8}>{props.value.phone2} </span> */}
						{t('callWreckersPhone2Lbl')}<span style={fw_8}>{props.value.phone2} </span>
					</Grid>
				</Grid>
			</CardContent>
		</Card>
	</div>
}


export default CallWreckersInfo;