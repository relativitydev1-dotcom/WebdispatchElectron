import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, NavLink } from 'react-router-dom';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { logoutUser } from '../../auth/store/userSlice';
import ConfirmationDialog from './ConfirmationDialog';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from 'src/app/main/SharedComponents/ErrorPage/ErrorPage';
import { PutOffDuty } from 'src/app/main/store/dispatchCallSlice';
import { useTranslation } from 'react-i18next';
import { NcicLogOff } from 'src/app/main/store/personSlice';

function UserMenu(props) {
  const dispatch = useDispatch();
  const { t } = useTranslation('languageConfig');
  const user = useSelector(({ auth }) => auth.user);
  const [open, setOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(null);
  const [msg, setMsg] = useState("");

  const userMenuClick = (event) => {
    setUserMenu(event.currentTarget);
  };

  const userMenuClose = () => {
    setUserMenu(null);
  };

  async function onDutyOffDutyClick() {
    if (user.userStatusPermission) {
      //user on duty or off duty
      if (!props.userCurrentStatus.onDuty) {
        //user off duty directly logout no confirmation needed
        const sessionid = localStorage.getItem("ncicSessionID") === null ? null : localStorage.getItem("ncicSessionID");
        if (sessionid !== null) {
          await dispatch(NcicLogOff({
            "sessionID": sessionid,
            "CSN_UserID": user.data.ncicUserName,
            "DAC": "JBPA",
            "ORI": "AR01601A1",
            AgencyCode: user.data?.defaultAgency
          }))
        }
        dispatch(logoutUser());
        userMenuClose();
      } else {
        //user on duty or user is assigned to a call need confirmation 
        //ConfirmationDialog opens
        if (props.userCurrentStatus.callAssigned) {
          setMsg("setCallActiveToOffDutyMsg");
        } else {
          setMsg("setCallInActiveToOffDutyMsg");
        }
        setOpen(true);
      }
    } else {
      const sessionid = localStorage.getItem("ncicSessionID") === null ? null : localStorage.getItem("ncicSessionID");
      if (sessionid !== null) {
        await dispatch(NcicLogOff({
          "sessionID": sessionid,
          "CSN_UserID": user.data.ncicUserName,
          "DAC": "JBPA",
          "ORI": "AR01601A1",
          AgencyCode: user.data?.defaultAgency
        }))
      }
      dispatch(logoutUser());
      userMenuClose();
    }
  }

  const handleClose = async (value) => {
    if (value === true) {
      // Here is users says yes then if on duty put off duty and logout
      // And if call is assigned and selected yes then clear call, put off duty and logout
      dispatch(PutOffDuty(true, user));
      const sessionid = localStorage.getItem("ncicSessionID") === null ? null : localStorage.getItem("ncicSessionID");
      if (sessionid !== null) {
        await dispatch(NcicLogOff({
          "sessionID": sessionid,
          "CSN_UserID": user.data.ncicUserName,
          "DAC": "JBPA",
          "ORI": "AR01601A1",
          AgencyCode: user.data?.defaultAgency
        }))
      }
      userMenuClose();
      setOpen(false);
    }
    else {
      //Here is selects no then just logout no need to put off duty or remove from call
      const sessionid = localStorage.getItem("ncicSessionID") === null ? null : localStorage.getItem("ncicSessionID");
      if (sessionid !== null) {
        await dispatch(NcicLogOff({
          "sessionID": sessionid,
          "CSN_UserID": user.data.ncicUserName,
          "DAC": "JBPA",
          "ORI": "AR01601A1",
          AgencyCode: user.data?.defaultAgency
        }))
      }
      dispatch(logoutUser());
      userMenuClose();
      setOpen(false);
    }
  }

  return (
    <>
      <Button
        className="min-h-40 min-w-40 px-0 md:px-16 py-0 md:py-6"
        onClick={userMenuClick}
        color="inherit"
      >
        <div className="hidden md:flex flex-col mx-4 items-end">
          <Typography component="span" className="font-semibold flex" color={props.userStatusFlag ? props.userCurrentStatus.onDuty === true ? "green" : "red" : ""}>
            {user.data.displayName}
          </Typography>
          {props.userStatusFlag ?
            <Typography className="text-11 font-medium capitalize" color={props.userCurrentStatus.onDuty === true ? "green" : "red"}>
              {props.userStatusFlag && props.userCurrentStatus.onDuty === true ? `On Duty: ${props.DispatchUserUnitName}` : "Off Duty"}
              {/* {(!user.role || (Array.isArray(user.role) && user.role.length === 0)) && 'Guest'} */}
            </Typography>
            :
            <Typography className="text-11 font-medium capitalize" color="text.secondary">
              {user.role.toString()}
              {(!user.role || (Array.isArray(user.role) && user.role.length === 0)) && 'Guest'}
            </Typography>
          }
        </div>
        {user.data.profilePic ? (
          <Avatar className="md:mx-4" alt="user photo" src={user.data.profilePic} />
        ) : (
          <Avatar className="md:mx-4">{user.data.displayName[0]}</Avatar>
        )}

      </Button>

      <Popover
        open={Boolean(userMenu)}
        anchorEl={userMenu}
        onClose={userMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        classes={{
          paper: 'py-8',
        }}
      >
        {!user.role || user.role.length === 0 ? (
          <>
            <MenuItem component={Link} to="/auth/login" role="button">
              <ListItemIcon className="min-w-40">
                <FuseSvgIcon>heroicons-outline:lock-closed</FuseSvgIcon>
              </ListItemIcon>
              <ListItemText primary="Login" />
            </MenuItem>

            <MenuItem component={Link} to="/register" role="button">
              <ListItemIcon className="min-w-40">
                <FuseSvgIcon>heroicons-outline:user-add </FuseSvgIcon>
              </ListItemIcon>
              <ListItemText primary="Register" />
            </MenuItem>
          </>
        ) : (
          <>
            <MenuItem component={Link} to="/userProfile" onClick={userMenuClose} role="button">
              <ListItemIcon className="min-w-40">
                <FuseSvgIcon>heroicons-outline:user-circle</FuseSvgIcon>
              </ListItemIcon>
              <ListItemText primary="My Profile" />
            </MenuItem>
            <MenuItem component={Link} to="/apps/ChangePassword" onClick={userMenuClose} role="button">
              <ListItemIcon className="min-w-40">
                <FuseSvgIcon>heroicons-outline:lock-closed</FuseSvgIcon>
              </ListItemIcon>
              <ListItemText primary="Change Password" />
            </MenuItem>
            {/* <MenuItem component={Link} to="/apps/mail" onClick={userMenuClose} role="button">
              <ListItemIcon className="min-w-40">
                <FuseSvgIcon>heroicons-outline:mail-open</FuseSvgIcon>
              </ListItemIcon>
              <ListItemText primary="Inbox" />
            </MenuItem> */}
            <MenuItem onClick={() => { onDutyOffDutyClick() }}>
              <ListItemIcon className="min-w-40">
                <FuseSvgIcon>heroicons-outline:logout</FuseSvgIcon>
              </ListItemIcon>
              <ListItemText primary="Logout" />
            </MenuItem>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog" />} onReset={() => { }}>
              <ConfirmationDialog
                id="ringtone-menu"
                keepMounted
                open={open}
                text={t(msg)}
                onClose={handleClose}
              >
              </ConfirmationDialog>
            </ErrorBoundary>
          </>
        )}

      </Popover>
    </>
  );
}

export default UserMenu;
