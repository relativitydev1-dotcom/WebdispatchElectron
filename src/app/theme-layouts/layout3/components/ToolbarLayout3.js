import { ThemeProvider } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Hidden from '@mui/material/Hidden';
import Toolbar from '@mui/material/Toolbar';
import clsx from 'clsx';
import { memo, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectFuseCurrentLayoutConfig, selectToolbarTheme } from 'app/store/fuse/settingsSlice';
import AdjustFontSize from '../../shared-components/AdjustFontSize';
import FullScreenToggle from '../../shared-components/FullScreenToggle';
import LanguageSwitcher from '../../shared-components/LanguageSwitcher';
import NotificationPanelToggleButton from '../../shared-components/notificationPanel/NotificationPanelToggleButton';
import UserMenu from '../../shared-components/UserMenu';
import Logo from '../../shared-components/Logo';
import DashboardUnitStatus from '../../shared-components/DashboardUnitStatus';
import { useMediaQuery } from "@mui/material";
import FuseScrollbars from "@fuse/core/FuseScrollbars";
import NotificationSocketPanelToggleButton from '../../shared-components/notificationSocketPanel/NotificationSocketPanelToggleButton';
import OnDutyButton from "../../shared-components/OnDutyButton";
import CallAlertButton from "../../shared-components/CallAlertButton";
import Alert from 'src/app/main/Dailog/Alert';
import Navigation from '../../shared-components/Navigation';

function ToolbarLayout3(props) {
  const config = useSelector(selectFuseCurrentLayoutConfig);
  const toolbarTheme = useSelector(selectToolbarTheme);
  const user = useSelector(({ auth }) => auth.user);
  const matches = useMediaQuery("(min-width:1560px)");

  const DepartmentRef = useRef();

  const DispatchUserCurrentStatus = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserCurrentStatus);
  let userStatusFlag = user.userStatusPermission;
  const DispatchUserUnitName = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserUnitName);

  //For Auto resize browser
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)
  const [windowHeight, setWindowHeight] = useState(window.innerHeight)
  const setWindowDimensions = () => {
    setWindowWidth(window.innerWidth)
    setWindowHeight(window.innerHeight)
  }

  useEffect(() => {
    window.addEventListener('resize', setWindowDimensions);
    return () => {
      window.removeEventListener('resize', setWindowDimensions)
    }
  }, [])

  return (
    <ThemeProvider theme={toolbarTheme}>
      <AppBar
        id="fuse-toolbar"
        className={clsx('flex relative z-20 shadow-md', props.className)}
        color="default"
        style={{ backgroundColor: toolbarTheme.palette.background.paper }}
      >
        <Toolbar className="container p-0  min-h-48 md:min-h-64">

          {config.navbar.display && (
            // <FuseScrollbars className="flex h-full items-center">
            <Navigation className="w-full mr-5" layout="horizontal" />
            // </FuseScrollbars>
          )}

          <Hidden lgDown>
            <div className={clsx('flex shrink-0 items-center')}>
              <Logo />
            </div>
          </Hidden>

          <div
            className={clsx("flex", "items-center", "scrollDashboard")}
            style={{ width: matches ? "70%" : "48%" }}
          >
            {(!user.doesNotUseOldRps && user?.data?.id) && (
              <FuseScrollbars className="overflow-auto">
                <DashboardUnitStatus />
              </FuseScrollbars>
            )}
          </div>

          {/* <div className="flex items-center px-8 md:px-0 h-full overflow-x-auto"> */}
          <div className="flex items-center px-8 md:px-0 h-full">

            <LanguageSwitcher />

            <AdjustFontSize />

            <FullScreenToggle />

            {/* <NotificationPanelToggleButton />

            <CallAlertButton /> */}

            {userStatusFlag && (user.data.userAccess[0].Dispatch ||
              user.data.userAccess[0].Current || user.data.userAccess[0].Replay
            ) && (
                <OnDutyButton DispatchUserCurrentStatus={DispatchUserCurrentStatus} />
              )}

            {(user.data.ncicPassword !== "" && user.data.ncicUserName !== "" && user.data.ncicUserName !== undefined && user.data.ncicPassword !== undefined) &&
              (user.data.userAccess[0].Dispatch ||
                user.data.userAccess[0].Current ||
                user.data.userAccess[0].Replay
              ) && (
                <NotificationSocketPanelToggleButton />
              )}

            <UserMenu userCurrentStatus={DispatchUserCurrentStatus} DispatchUserUnitName={DispatchUserUnitName} userStatusFlag={userStatusFlag} />
          </div>
        </Toolbar>
      </AppBar>
      <Alert ref={DepartmentRef} />
    </ThemeProvider>
  );
}

export default memo(ToolbarLayout3);
