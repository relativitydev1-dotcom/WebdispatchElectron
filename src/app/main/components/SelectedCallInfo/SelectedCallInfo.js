import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import Button from '@mui/material/Button';
import moment from 'moment';
import Link from '@mui/material/Link';
import "./SelectedCallInfo.css";
import { isEmptyOrNull } from '../../utils/utils';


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

function SelectedCallInfo(props) {
	const { t } = useTranslation('languageConfig');

	return <div>
		<CardContent>
			<Grid container>
				{!isEmptyOrNull(props.value) &&
					<Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
						<Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem', padding: '0px' }}>
							<span className="callType">{props.value.callType ? props.value.callType.toUpperCase() : props.value.callType} </span>
						</Grid>
						<Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
							<span className='callAddress'>{props.value.callLocation} </span>
						</Grid>
						<Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={window.innerWidth <= 1612 ? fw_1 : fw_2}>
							{t('callerInfo')}: {props.value.callerName || props.value.callerPhone ? <span><span className='callCaller'>{props.value.callerName}</span>&nbsp;<span className='callPhone'>{`-${props.value.callerPhone}`}</span></span> : ""}
						</Grid>
						<Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={window.innerWidth <= 1612 ? fw_1 : fw_2}>
							{t('receivedOn')}:&nbsp;
							{props.value.receiveDateTime !== ""
								? (
									<span className='callPhone'>
										{moment(new Date(props.value.receiveDateTime)).format('MM/DD - HH:mm')}
									</span>
								)
								: <span className='callPhone'>{props.value.receiveDateTime} </span>
							}
							<br />
							{!isEmptyOrNull(props.callDetails)
								?
								<>
									{
										props.isSearchFlag &&
										<Button
											type="button"
											variant="contained"
											color="primary"
											aria-label="Call Path"
											style={{ height: '25px' }}
											onClick={() => props.passCallPath()}
											value="legacy">
											{t("callPath")}
										</Button>
									}
								</>
								: <></>
							}

						</Grid>
						<Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
							<span className='callAddress'>{t('callIdLbl')}: {props.value.callID} </span>
							{props.isSearchFlag &&
								<Button
									type="button"
									variant="contained"
									color="primary"
									aria-label="Call Path"
									style={{ height: '25px' }}
									onClick={() => props.passCallPath()}
									value="legacy">
									{t("callPath")}
								</Button>
							}
						</Grid>
					</Grid>
				}
			</Grid>
		</CardContent>
	</div>
}
export default SelectedCallInfo;