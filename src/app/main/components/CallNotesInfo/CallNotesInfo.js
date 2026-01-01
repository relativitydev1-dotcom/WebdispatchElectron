import React, { useState, useEffect, useRef } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import moment from 'moment';

const fw_5 = {
	fontWeight: '500',
	fontSize: '13px'
};

const fw_8 = {
	fontWeight: '700',
	fontSize: '15px'
};

const fw_20 = {
	fontWeight: '600',
	fontSize: '13px'
};

const fw_15 = {
	fontWeight: '500',
	fontSize: '11px'
};

function CallNotesInfo(props) {

	return <div>
		<Card variant="outlined" style={{ margin: '1px' }}>
			<CardContent>
				<Grid container spacing={1} style={{ fontSize: '1.15rem' }}>

					<Grid item xs={6}>
						{props.value.noteDateTime !== ""
							? (
								<span style={window.innerWidth <= 1280 ? fw_15 : fw_5}>
									{moment(new Date(props.value.noteDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
								</span>
							)
							: <span style={window.innerWidth <= 1280 ? fw_15 : fw_5}>{props.value.noteDateTime} </span>
						}
					</Grid>
					<Grid item xs={6}>
						<span style={window.innerWidth <= 1280 ? fw_15 : fw_5}>{props.value.noteBy} </span>
					</Grid>
					<Grid item xs={12}>
						{props.value.note.indexOf('</') !== -1
							? (
								<div style={{ fontWeight: '700', fontSize: '15px', color: 'blue' }} dangerouslySetInnerHTML={{ __html: props.value.note.replace(/(<? *script)/gi, 'illegalscript') }} >
								</div>
							)
							: <span style={window.innerWidth <= 1280 ? fw_20 : fw_8}>{props.value.note} </span>
						}
					</Grid>
				</Grid>
			</CardContent>
		</Card>
	</div>
}

export default CallNotesInfo;

