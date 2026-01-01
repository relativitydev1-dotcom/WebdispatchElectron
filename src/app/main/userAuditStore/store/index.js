import { combineReducers } from '@reduxjs/toolkit';
import userAudit from './userAuditSlice';

const authReducers = combineReducers({
	userAudit
});

export default authReducers;
