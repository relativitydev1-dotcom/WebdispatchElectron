import React, { useEffect } from 'react';
import Grid from '@mui/material/Grid';
import AutoSearch from 'app/fuse-layouts/shared-components/SearchBox/AutoSearch';
import { useTranslation } from 'react-i18next';
import './VehiclePickList.css';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../../SharedComponents/ErrorPage/ErrorPage';

const VehicleType = (props) => {
	const { t } = useTranslation('languageConfig');

	const [vehicleTypeValue, setVehicleTypeValue] = React.useState('');
	// 
	props.vehicletypedata(vehicleTypeValue);
	return (
		<div>
			<Grid container spacing={1} className="mb-4 mt-4">
				<Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
					<ErrorBoundary
						FallbackComponent={(props) => <ErrorPage {...props} componentName="AutoSearch" />}
						onReset={() => { }}>
						<AutoSearch
							lable='Search by Name, DL, SSN, Phone'
							type="veh"
							name="Vehicle"
							className="w-full"
							variant="outlined"
							vehicleTypeValue={setVehicleTypeValue}
							value={vehicleTypeValue}
						/>
					</ErrorBoundary>
				</Grid>
			</Grid>
		</div>
	);
};

export default VehicleType;
