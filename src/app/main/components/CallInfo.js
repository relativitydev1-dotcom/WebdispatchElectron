import React, { useEffect } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import 'leaflet/dist/leaflet.css';
import moment from 'moment';
import Badge from '@mui/material/Badge';
import { withStyles } from "@mui/styles";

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

const fw_8 = {
	fontWeight: '600',
	fontSize: '13px'
};
const fw_4 = {
	fontWeight: '400',
	fontSize: '12px'
};
const fw_80 = {
	fontWeight: '800',
	fontSize: '14px'
}
const mdfw_8 = {
	fontWeight: '600',
	fontSize: '9px'
};
const mdfw_4 = {
	fontWeight: '400',
	fontSize: '8px'
};
const mdfw_80 = {
	fontWeight: '800',
	fontSize: '10px'
}


function CallInfo(props) {

	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent>
				<Grid container style={{ fontSize: '1.15rem' }}>
					<Grid item xs={1}>
						<span style={props.value.priority.toLowerCase() === 'high' ? highCss : (props.value.priority.toLowerCase() === 'medium' ? mediumCss : lowCss)}></span>
					</Grid>
					<Grid item xs={9}>
						<Grid item xs={12}>
							{/* <span style={fw_80}>{props.value.callType.xyz.xyz} </span> */}
							<span style={window.innerWidth >= 1280 ? fw_80 : mdfw_80}>{props.value.callType} </span>
						</Grid>
						<Grid item xs={12}>
							<span style={window.innerWidth >= 1280 ? fw_4 : mdfw_4}>{props.value.callLocation} </span>
						</Grid>
						<Grid item xs={12}>
							{props.value.receiveDateTime !== ""
								? (
									<span style={window.innerWidth >= 1280 ? fw_8 : mdfw_8}>
										{moment(new Date(props.value.receiveDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
									</span>
								)
								: <span style={window.innerWidth >= 1280 ? fw_8 : mdfw_8}>{props.value.receiveDateTime} </span>
							}
						</Grid>
						<Grid item xs={12}>
							<Grid>
								<IconButton style={{ padding: '0px' }}>
									<StyledBadge badgeContent={props.value.policeUnits} color="secondary">
										<Icon>local_police</Icon>
									</StyledBadge>
								</IconButton>

								<IconButton style={{ paddingLeft: '24px' }}>
									<StyledBadge badgeContent={props.value.fireUnits} color="secondary">
										<Icon>local_fire_department</Icon>
									</StyledBadge>
								</IconButton>
								<IconButton style={{ paddingLeft: '17px' }}>
									<StyledBadge badgeContent={props.value.emsUnits} color="secondary">
										<Icon>local_pharmacy</Icon>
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

