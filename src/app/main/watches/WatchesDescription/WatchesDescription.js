import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import './WatchesDescription.css';
import moment from 'moment';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useTranslation } from 'react-i18next';
import WatchesHistoryPanelToggleButton from 'app/theme-layouts/shared-components/watcheshistoryPanel/WatchesHistoryPanelToggleButton';
import { Backdrop } from '@mui/material';
import FuseLoading from '@fuse/core/FuseLoading';
import { makeStyles } from "@mui/styles"

const useStyles = makeStyles((theme) => ({
	backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}));


function WatchesDescription(props) {

	const themes = useSelector(({ fuse }) => fuse.settings.current);
	const handleDarkMode = (event) => {
		props.handledarkmode(event.target.checked);
	};
	const classes = useStyles(props);
	const { t } = useTranslation('languageConfig');
	const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.selectecWatchCall);
	const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.isloading);
	const [loading, setLoading] = useState();
	useEffect(() => {
		setLoading(isloadingvalue)
	}, [isloadingvalue, selectedCall]);

	useEffect(() => {
		const mediaQuery = window.matchMedia('(max-width: 1367px)');
		const handleMediaQueryChange = () => window.location.reload();

		mediaQuery.addEventListener('change', handleMediaQueryChange);

		return () => mediaQuery.removeEventListener('change', handleMediaQueryChange);
	}, []);

	return (
		<>
			<div className='py-2'>
				<Card className='p-13 pt-4 w-full' variant="outlined">
					<CardContent className='p-13'>
						<Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
							<div>
								<Grid className='flex justify-end' item xs={12} sm={12} md={12} lg={12} xl={12}>
									<Backdrop className={classes.backdrop} open={loading}>
										<FuseLoading variant="determinate" />
									</Backdrop>
									<Grid item xs={10} sm={10} md={10} lg={10} xl={10}>
										<span className='callCity addressLabel'>{selectedCall.address}, {selectedCall.city} </span><br></br>
										<span className='callCity addressLabel'>{selectedCall.extraPatrolReason}</span>
									</Grid>

									<Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
										<div style={{ float: 'right' }}>
											<span className='callAddress whitespace-nowrap addressLabel'>{selectedCall.watchTimeText} </span>
										</div>

									</Grid>
								</Grid>
							</div>
						</Grid>

						<Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
							<div>
								<Grid className='flex justify-end' item xs={12} sm={12} md={12} lg={12} xl={12}>
									<Grid item xs={10} sm={10} md={10} lg={10} xl={10}>
										<span className="callCaller addressLabel">{selectedCall.description}</span><br></br>
										<span className="callCaller addressLabel">{t("timeFrame")}- {selectedCall.startDate !== ""
											? (
												<span className='callAddress font-extrabold addressLabel'>
													{moment(new Date(selectedCall.startDate)).format('MM/DD/YYYY')} {t("to")} {moment(new Date(selectedCall.endDate)).format('MM/DD/YYYY')}
												</span>
											)
											: <span className='callAddress font-extrabold addressLabel'>{selectedCall.startDate} </span>
										}</span><br></br>
									</Grid>

									<Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
										<FormControlLabel
											control={<Switch
												name="checked"
												inputProps={{ 'aria-label': 'secondary checkbox' }}
											/>}
											onChange={handleDarkMode}
											checked={props.darkMode}
											label={t('dark')}
											color='primary'
											className='py-8 flex justify-end addressLabel'
										/>

									</Grid>
									{/* <div className='mt-14'> */}
									{/* {
										window.innerWidth <= 1281 &&
										<WatchesHistoryPanelToggleButton />
									} */}
									{/* </div> */}
								</Grid>
							</div>
						</Grid>

					</CardContent>
				</Card>
			</div>
		</>
	);
}

export default WatchesDescription;
