import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import { makeStyles } from '@mui/styles';
//import { TextField } from "@mui/material";
import './WatchesActivityTypes.css';
import { AddNewActivityToWatchList } from '../../store/watchesSlice';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';

const useStyles = makeStyles((theme) => ({
	buttonGroupRoot: { display: 'flex', flexDirection: 'row', alignItems: 'center', },
	buttonname: { fontSize: 40 }
}));

let data = null;
function WatchesActivityTypes(props) {
	const dispatch = useDispatch();
	const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.selectecWatchCall);
	const classes = useStyles(props);
	const { t } = useTranslation('languageConfig');
	const navbarTheme = useSelector(selectNavbarTheme);
	const nav_css = {
		backgroundColor: navbarTheme.palette.primary.main,
		color: navbarTheme.palette.primary.contrastText,
	}

	const [notes, setNotes] = useState();
	const [id, setId] = useState('');
	const [selectedButton, setSelectedButton] = useState(false);

	useEffect(() => {
		setId('');
	}, [selectedCall]);

	const watchesActivityTypeClick = (event) => {
		setSelectedButton(true);
		setId(parseInt(event.target.value))
		data = {
			"WatchID": selectedCall.watchID,
			"ActivityTypeID": parseInt(event.target.value),
			"Notes": "",
			"ActivityDateTime": new Date().toLocaleString()
		}
	};

	const saveClick = () => {
		data.Notes = notes;
		dispatch(AddNewActivityToWatchList(data, selectedCall.watchID, selectedCall.numActivity));
		setNotes("");
		setId('');
		data = null;
	};

	const handleChange = (event) => {
		setNotes(event.target.value);
	};

	return (
		<div>
			<Card className='w-full' variant="outlined">
				<CardContent >
					<div >
						<Typography variant="h3">
							<div className='justify-between'>
								<ButtonGroup className='grid w-1/4 gap-2 grid-rows-3 grid-flow-col !border-0 !border-right-0 !shadow-none' size="small" color="secondary" variant="contained">
									{
										props.activityTypes && props.activityTypes.map(((item, index) => (
											<Button className="row-span-1 !border-0 !border-right-0 classes.buttonname" onClick={watchesActivityTypeClick} value={item.activityTypeID}
												style={
													id === item.activityTypeID
														? { backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText }
														: {}
												}
											>
												{item.activityType.toUpperCase()}</Button>
										)))
									}
								</ButtonGroup>
							</div>
						</Typography>
						<div className='my-16'>
							<Grid className='flex' item xs={12} sm={12} md={12} lg={12} xl={12}>
								<Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
									<Box
										component="form"
										noValidate
										autoComplete="off"
									>
										<div>
											<TextField
												id="outlined-multiline-static"
												label={t("notesInformation")}
												className='w-full'
												multiline
												rows={4}
												value={notes}
												onChange={handleChange}
											/>
										</div>
									</Box>
								</Grid>
							</Grid>
							<Grid className='py-8 pl-8 mx-auto' style={{ float: 'right' }} item xs={12} sm={12} md={12} lg={12} xl={12}>
								<Button
									type="submit"
									variant="contained"
									color="primary"
									aria-label="Save"
									className="normal-case h-48"
									value="legacy"
									onClick={saveClick}
								>
									{t("save")}
								</Button>
							</Grid>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

export default WatchesActivityTypes;
