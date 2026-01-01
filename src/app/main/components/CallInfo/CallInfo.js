import React, { useState, useEffect, useRef } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import moment from 'moment';
import Badge from '@mui/material/Badge';
import { withStyles } from '@mui/styles';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import { useDispatch, useSelector } from 'react-redux';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { updateSelectedCall } from '../../store/dispatchCallSlice';


const StyledBadge = withStyles((theme) => ({
	badge: {
		right: -9,
		top: 12,
		border: `2px solid ${theme.palette.background.paper}`,
		padding: '0 4px',
	},
}))(Badge);

const highCss = {
	display: 'inline-block', borderLeft: '5px solid #d84315', height: '100%'
}
const mediumCss = {
	display: 'inline-block', borderLeft: '5px solid #ff9800', height: '100%'
}
const lowCss = {
	display: 'inline-block', borderLeft: '5px solid #039be5', height: '100%'
}

const fw_80 = {
	fontWeight: '800',
	fontSize: '14px'
}
const fw_8 = {
	fontWeight: '600',
	fontSize: '13px'
};
const fw_4 = {
	fontWeight: '400',
	fontSize: '12px'
};
const fw_50 = {
	fontWeight: '700',
	fontSize: '12px'
}
const fw_35 = {
	fontWeight: '500',
	fontSize: '12px'
};
const fw_25 = {
	fontWeight: '500',
	fontSize: '11px'
}



function CallInfo(props) {
	const trafficStopRef = useRef();
	const dispatch = useDispatch();
	const navbarTheme = useSelector(selectNavbarTheme);
	const iconStyle = props.selectedCallId.callID === props.value.callID ? { color: 'white' } : { color: 'gray' }
	const selectedCardStyle = props.selectedCallId.callID === props.value.callID ?									// Switch colors for light and dark theme accordingly RG - 10/10/24 
		navbarTheme.palette.mode === 'light' ?
			{ backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText } : { backgroundColor: navbarTheme.palette.secondary.main, color: navbarTheme.palette.primary.contrastText } :
		navbarTheme.palette.mode === 'light' ?
			{ background: 'white', color: 'black' } : { backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText }


	let isShow = false

	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent style={selectedCardStyle}>
				<Grid container style={{ fontSize: '1.15rem' }}>
					<Grid item xs={1}>
						<span style={props.value.priority.toLowerCase() === 'high' ? highCss : (props.value.priority.toLowerCase() === 'medium' ? mediumCss : lowCss)}></span>
					</Grid>
					<Grid item xs={9}>
						<Grid item xs={12}>
							{/* <span style={window.innerWidth < 1281 && window.innerHeight < 1025 ? fw_50 : fw_80}>{props.value.callType} </span> */}
							<span style={window.innerWidth < 1612 ? fw_50 : fw_80}>{props.value.callType} </span>
							{/* {props.value.callType === "TRAFFIC STOP" && <OpenInNewIcon onClick={() => TrafficStop(props.value)} style={{ float: "right", cursor: "pointer" }}></OpenInNewIcon>} */}
						</Grid>
						<Grid item xs={12}>
							{/* <span style={window.innerWidth < 1281 && window.innerHeight < 1025 ? fw_25 : fw_4}>{props.value.callLocation} </span> */}
							<span style={window.innerWidth < 1612 ? fw_25 : fw_4}>{props.value.callLocation} </span>
						</Grid>
						<Grid item xs={12}>
							{props.value.receiveDateTime !== ""
								? (
									// <span style={window.innerWidth < 1281 && window.innerHeight <= 1025 ? fw_35 : fw_8}>
									<span style={window.innerWidth < 1612 ? fw_35 : fw_8}>
										{moment(new Date(props.value.receiveDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
									</span>
								)
								// : <span style={window.innerWidth < 1281 && window.innerHeight < 1025 ? fw_35 : fw_8}>{props.value.receiveDateTime} </span>
								: <span style={window.innerWidth < 1612 ? fw_35 : fw_8}>{props.value.receiveDateTime} </span>
							}
						</Grid>
						<Grid item xs={12}>
							<Grid>
								<IconButton style={{ padding: '0px' }}>
									<StyledBadge badgeContent={props.value.policeUnits} color="secondary">
										<Icon style={iconStyle}>local_police</Icon>
									</StyledBadge>
								</IconButton>

								<IconButton style={{ paddingLeft: '24px' }}>
									<StyledBadge badgeContent={props.value.fireUnits} color="secondary">
										<Icon style={iconStyle}>local_fire_department</Icon>
									</StyledBadge>
								</IconButton>
								<IconButton style={{ paddingLeft: '17px' }}>
									<StyledBadge badgeContent={props.value.emsUnits} color="secondary">
										<Icon style={iconStyle}>local_pharmacy</Icon>
									</StyledBadge>
								</IconButton>
							</Grid>
						</Grid>
					</Grid>
				</Grid>
			</CardContent>
		</Card>

	</div>

}


export default CallInfo;