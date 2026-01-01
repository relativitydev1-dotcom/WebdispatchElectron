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


function CallPersonInfo(props) {
	const { t } = useTranslation('languageConfig');
	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent>
				<Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
					<Grid item xs={6}>
						<span style={fw_80}>{props.value.personName} </span>
					</Grid>
					<Grid item xs={6}>
						<span style={fw_8}>{props.value.association} </span>
					</Grid>
					<Grid item xs={6}>
						{/* DOB: */}
						{t('callPersonDobLbl')}
						{props.value.dob !== ""
							? (
								<span style={fw_8}>
									{new Date(props.value.dob).toLocaleDateString()}
								</span>
							)
							: <span style={fw_8}>{props.value.dob} </span>
						}
					</Grid>
					<Grid item xs={6}>
						{/* Gender:  */}
						{t('callPersonGenderLbl')}: <span style={fw_8}>{props.value.sex} </span>
					</Grid>
					<Grid item xs={6}>
						{/* Race */}
						{t('callPersonRaceLbl')}: <span style={fw_8}>{props.value.race} </span>
					</Grid>
					<Grid item xs={6}>
						{/* Arrested */}
						{t('callPersonArrestedLbl')}: <span style={fw_8}>{props.value.arrested} </span>
					</Grid>
				</Grid>
			</CardContent>
		</Card>
	</div>
}

export default CallPersonInfo;