import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import './WatchesHistory.css';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import moment from 'moment';

const fw_8 = {
	fontWeight: '600',
	fontSize: '13px'
};
const fw_80 = {
	fontWeight: '800',
	fontSize: '15px'
};
const mdfw_8 = {
	fontWeight: '600',
	fontSize: '10px'
};
const mdfw_80 = {
	fontWeight: '800',
	fontSize: '13px'
}

function WatchesHistory(props) {
	return (
		<div>
			<Card variant="outlined" style={{ margin: '1px' }}>
				<CardContent>
					<Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
						<Grid item xs={6}>
							{props.value.activityDateTime !== ""
								? (
									<span className='chkHistrylabelDate' style={window.innerWidth > 1280 ? fw_8 : mdfw_8}>
										{moment(new Date(props.value.activityDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
									</span>
								)
								: <span className='chkHistrylabelDate' style={window.innerWidth > 1280 ? fw_8 : mdfw_8}>{props.value.activityDateTime} </span>
							}
						</Grid>
						<Grid item xs={6}>
							<span className='chkHistryLabel' style={window.innerWidth > 1280 ? fw_80 : mdfw_80}>{props.value.officerName} </span>
						</Grid>
						<Grid item xs={6}>
							<span className='chkHistryLabel' style={window.innerWidth > 1280 ? fw_80 : mdfw_80}>{props.value.watchActivityType.toUpperCase()} </span>
						</Grid>
						<Grid item xs={6}>
							<span className='chkHistryLabel' style={window.innerWidth > 1280 ? fw_8 : mdfw_8}>{props.value.notes} </span>
						</Grid>
					</Grid>
				</CardContent>
			</Card>
		</div>
	);
}

export default WatchesHistory;
