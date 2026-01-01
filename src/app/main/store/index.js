import { combineReducers } from '@reduxjs/toolkit';
import dispatchCall from './dispatchCallSlice';
import vehicle from './vehicleSlice';
import wrecker from './wreckerSlice';
import person from './personSlice';
import location from './locationSlice';
import organization from './organizationSlice';
import replaySearch from './replayHistorySlice';
import user from './UserSlice';
import userAudit from './userAuditSlice';
import gun from './gunSlice';
import boat from './boatSearchSlice';
import article from './articleSearchSlice';
import watchesSlice from './watchesSlice';
import dispatchChatSlice from './dispatchChatSlice';
import myScheduleSclice from './shiftAllocationScheduleSlice';
import dispatchCallAlerts from './dispatchCallAlertsSlice';
import errorLogSlice from './errorLogSlice';
import incident from './incidentSlice';
import personIncident from './PersonIncidentSlice'
import violationSlice from './violationSlice'
import vehicleIncident from './incidentVehicleSlice'
import incidentFileUpload from './incidentFileUploadSlice';
import incidentNotes from './incidentNotesSlice'
import incidentSecuritySlice from './incidentSecuritySlice'
import incidentOrganisationSlice from './incidentOrganisationSlice'
import violationIncident from './incidentViolationSlice';
import agency from './agencySlice';
import masterAddress from './masterAddressSlice';
import incidentProperty from './incidentPropertySlice';
import communicationLog from './communicationLogsSlice';
import agencyUsers from './usersSlice';
import citation from './citationSlice';
import violationCitation from './citationViolationSlice';
import vehicleCitation from './citationVehicleSlice';
import personCitation from './personCitationSlice';

const dispatchCallsReducers = combineReducers({
	dispatchCall,
	vehicle,
	wrecker,
	person,
	location,
	organization,
	replaySearch,
	user,
	userAudit,
	gun,
	boat,
	article,
	violationSlice,
	watchesSlice,
	dispatchChatSlice,
	myScheduleSclice,
	dispatchCallAlerts,
	errorLogSlice,
	incident,
	personIncident,
	violationSlice,
	vehicleIncident,
	incidentFileUpload,
	incidentNotes,
	violationIncident,
	incidentSecuritySlice,
	incidentOrganisationSlice,
	agency,
	masterAddress,
	incidentProperty,
	communicationLog,
	agencyUsers,
	citation,
	violationCitation,
	vehicleCitation,
	personCitation
});

export default dispatchCallsReducers;
