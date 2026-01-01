import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import Button from '@mui/material/Button';
import moment from 'moment';
import Link from '@mui/material/Link';
import "./SelectedVideoCallData.css";
import { isEmptyOrNull } from 'src/app/main/utils/utils';

const fw_1 = {
	padding: '0px',
	fontWeight: '600',
	fontSize: '10px'
}

const fw_2 = {
	padding: '0px',
	fontWeight: '700',
	fontSize: '12px'
}

function SelectedVideoCallData(props) {
	const { t } = useTranslation('languageConfig');

	return <div>
		<CardContent>
			<Grid container>
				{!isEmptyOrNull(props.value) &&
					<Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
						<Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ fontSize: '1.15rem', padding: '0px' }}>
							<span className="callType">{props.value.callType ? props.value.callType.toUpperCase() : props.value.callType} </span>
						</Grid>
						{!isEmptyOrNull(props.value.callLocation) && <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
							<span className='callAddress'>{props.value.callLocation} </span>
						</Grid>}
						<Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
							<span className='callAddress'>Call Number: {props.value.callID} </span>
						</Grid>

					</Grid>
				}
			</Grid>
		</CardContent>
	</div>
}
export default SelectedVideoCallData;