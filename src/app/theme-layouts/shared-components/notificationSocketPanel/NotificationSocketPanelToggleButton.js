import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import { useDispatch, useSelector } from 'react-redux';
import withReducer from 'app/store/withReducer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import reducer from './store';
import { toggleNotificationSocketPanel } from './store/stateSlice';
import { GetNcicHistories } from 'src/app/main/store/personSlice';
import { useEffect } from 'react';


function NotificationSocketPanelToggleButton(props) {
  const notifications = []
  const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
  const dispatch = useDispatch();
  const user = useSelector(({ auth }) => auth.user);
  const NCICHistoryData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.NCICHistoryData);

  const getSocketCallData = (token) => {
    dispatch(toggleNotificationSocketPanel())
  }

  useEffect(() => {
    const agencyCode = localStorage.getItem("agencyCode");
    dispatch(GetNcicHistories(agencyCode, currentRPSUserDetails === null ? "0" : currentRPSUserDetails.RPSUserID))
  }, [])

  return (
    <Badge badgeContent={NCICHistoryData.filter(x => x.isView === false).length == 0 ? "0" : NCICHistoryData.filter(x => x.isView === false).length} color="primary">
      <IconButton
        className="w-40 h-40"
        onClick={getSocketCallData}
        size="large"
      >
        {props.children}
      </IconButton>
    </Badge>
  );
}

NotificationSocketPanelToggleButton.defaultProps = {
  children: <FuseSvgIcon>heroicons-outline:clock</FuseSvgIcon>,
};

export default withReducer('notificationSocketPanel', reducer)(NotificationSocketPanelToggleButton);
