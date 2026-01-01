import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import moment from 'moment';

import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import FuseUtils from '@fuse/utils';
import FuseScrollbars from '@fuse/core/FuseScrollbars';

const fw_8 = {
	fontWeight: '600',
	fontSize: '13px'
};
const fw_80 = {
	fontWeight: '800',
	fontSize: '15px'
}


function CallUnitInfo(props) {
	const { t } = useTranslation('languageConfig');
	const rows = [
		{ label: 'unitBranchName', sort: true },
		{ label: 'unitDispatch', sort: true },
		{ label: 'unit', sort: true },
		{ label: 'unitStatus', sort: true },
		{ label: 'unitDispatched', sort: true },
		{ label: 'unitEnRoute', sort: true },
		{ label: 'unitArrived', sort: true },
		{ label: 'unitTransporting', sort: true },
		{ label: 'unitBegin', sort: true },
		{ label: 'unitEnd', sort: true },
		{ label: 'unitDest', sort: true },
		{ label: 'unitCleared', sort: true }
	];
	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent>
				<TableContainer component={Paper}>
					<Table size="small" aria-label="a dense table">
						<TableHead>
							<TableRow>
								{rows.map((row) => (
									<TableCell>{t(row.label)}</TableCell>
								))}
							</TableRow>
						</TableHead>
						<TableBody>
							{props.value.map((row) => (
								<TableRow key={row.officerName}>
									<TableCell component="th" scope="row">
										{row.unitBranchName}
									</TableCell>
									<TableCell>{row.dispatchNumber}</TableCell>
									<TableCell>{row.unitNumber}</TableCell>
									<TableCell>{row.callStatus}</TableCell>
									<TableCell>{row.dispatcheDateTime !== ""
										? (
											<span style={fw_8}>
												{moment(new Date(row.dispatcheDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
											</span>
										)
										: <span style={fw_8}>{row.dispatcheDateTime} </span>
									}</TableCell>
									<TableCell>{row.enrouteDateTime !== ""
										? (
											<span style={fw_8}>
												{!props.isElapse ? moment(new Date(row.enrouteDateTime)).format('MM/DD/YYYY, HH:mm:ss') :
													moment.utc(moment(new Date(row.enrouteDateTime), "HH:mm:ss").diff(moment(new Date(row.dispatcheDateTime), "HH:mm:ss"))).format("HH:mm:ss")
												}
											</span>
										)
										: <span style={fw_8}>{row.enrouteDateTime} </span>
									}</TableCell>
									<TableCell>{row.arrivedOnSceneDateTime !== ""
										? (
											<span style={fw_8}>
												{!props.isElapse ? moment(new Date(row.arrivedOnSceneDateTime)).format('MM/DD/YYYY, HH:mm:ss') :
													moment.utc(moment(new Date(row.arrivedOnSceneDateTime), "HH:mm:ss").diff(
														moment(row.enrouteDateTime !== "" ? new Date(row.enrouteDateTime)
															: new Date(row.dispatcheDateTime), "HH:mm:ss"))).format("HH:mm:ss")
												}
											</span>
										)
										: <span style={fw_8}>{row.arrivedOnSceneDateTime} </span>
									}</TableCell>
									<TableCell>{row.transportingDateTime !== ""
										? (
											<span style={fw_8}>
												{moment(new Date(row.transportingDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
											</span>
										)
										: <span style={fw_8}>{row.transportingDateTime} </span>
									}</TableCell>
									<TableCell>{row.transportBegin}</TableCell>
									<TableCell>{row.transportEnd}</TableCell>
									{/* <TableCell>{row.transportDest}</TableCell> */}
									<TableCell>{row.arrivedAtTransDestDateTime !== ""
										? (
											<span style={fw_8}>
												{moment(new Date(row.arrivedAtTransDestDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
											</span>
										)
										: <span style={fw_8}>{row.arrivedAtTransDestDateTime} </span>
									}</TableCell>
									<TableCell>{row.clearedDateTime !== ""
										? (
											<span style={fw_8}>
												{!props.isElapse ? moment(new Date(row.clearedDateTime)).format('MM/DD/YYYY, HH:mm:ss') :
													moment.utc(moment(new Date(row.clearedDateTime), "HH:mm:ss")
														.diff(moment(row.arrivedOnSceneDateTime !== "" ? new Date(row.arrivedOnSceneDateTime) :
															new Date(row.enrouteDateTime), "HH:mm:ss"))).format("HH:mm:ss")
												}
											</span>
										)
										: <span style={fw_8}>{row.clearedDateTime} </span>
									}</TableCell>

								</TableRow>
							))}
						</TableBody>
					</Table>
				</TableContainer>
			</CardContent>
		</Card>
	</div >
}

export default CallUnitInfo;