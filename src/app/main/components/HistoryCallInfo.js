import React, { useState, useEffect, useRef } from 'react';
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

function HistoryCallInfo(props) {
	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent>
				<Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
					<Grid item xs={6}>
						<span style={fw_80}>{props.value.callType} </span>
					</Grid>
					<Grid item xs={6}>
						<span style={fw_8}>{props.value.receivedDateTime} </span>
					</Grid>
					<Grid item xs={12}>
						<span style={fw_8}>{props.value.fullAddress} </span>
					</Grid>
					<Grid item xs={12}>
						<span style={fw_8}>{props.value.dispatchNote} </span>
					</Grid>
				</Grid>
			</CardContent>
		</Card>
	</div>
}

export default HistoryCallInfo;