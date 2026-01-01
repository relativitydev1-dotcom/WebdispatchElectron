import { motion } from "framer-motion";
import FusePageSimple from "@fuse/core/FusePageSimple";
import Avatar from "@mui/material/Avatar";
import { makeStyles } from "@mui/styles";
import Typography from "@mui/material/Typography";
import React, { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import AppBar from "@mui/material/AppBar";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import { useTranslation } from "react-i18next";
import { Toolbar, Grid, CircularProgress } from "@mui/material";
import { green } from "@mui/material/colors";
import { ClearUserData, } from "../../store/UserSlice";
import { setDashboardDisplay } from "../../store/dispatchCallSlice";
import { verifyUserSession } from "../../../auth/store/loginSlice";
import RpsAuthComponent from "../../components/RpsAuthComponent";
import ChatAudibleTone from "../../SharedComponents/ChatAudibleTone/ChatAudibleTone";
import UserDefaultLocationSetting from "../../SharedComponents/UserDefaultLocationSetting/UserDefaultLocationSetting";
import UserDefaultMFATypeSettings from "../../SharedComponents/UserDefaultMFATypeSetting/UserDefaultMFATypeSettings";
import UserDefaultAgencySetting from "../../SharedComponents/UserDefaultAgencySetting/UserDefaultAgencySettings";
import UserNCICSettings from "../../SharedComponents/UserNCICSettings/UserNCICSettings";
import { getUserDefaultSettings } from "../../../auth/store/userSlice";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../../SharedComponents/ErrorPage/ErrorPage";
import PersonalInformation from "../../components/PersonalInformation/PersonalInformation";
import UserAlertSoundSetting from "../../components/UserAlertSoundSetting/UserAlertSoundSetting";

const useStyles = makeStyles((theme) => ({
  layoutHeader: {
    height: 120,
    minHeight: 100,
    paddingTop: 20,
    [theme.breakpoints.down("md")]: {
      height: 240,
      minHeight: 240,
    },
  },
  buttonSuccess: {
    backgroundColor: green[500],
    "&:hover": {
      backgroundColor: green[700],
    },
  },
  wrapper: {
    margin: theme.spacing(1),
    position: "relative",
  },
  buttonProgress: {
    color: green[500],
    position: "absolute",
    top: "5%",
    left: "5%",
    marginTop: 0,
    marginLeft: -12,
  },
}));

function ProfilePage() {
  const classes = useStyles();
  const { t } = useTranslation("languageConfig");
  const dispatch = useDispatch();
  const [success, setSuccess] = React.useState(false);

  const user = useSelector(({ auth }) => auth.user);
  const register = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.user);
  const setDefaultAgency = useSelector(({ auth }) => auth.user.setDefaultAgency);

  useEffect(() => {
    let id = localStorage.getItem("userId");
    dispatch(getUserDefaultSettings(id));
  }, []);

  useEffect(() => {
    dispatch(setDashboardDisplay(false));
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (register.profileUpdate || success || register.audioUpdate) {
      dispatch(verifyUserSession());
      dispatch(ClearUserData());
    }
    // eslint-disable-next-line
  }, [register.profileUpdate, success, register.audioUpdate]);

  return (
    <FusePageSimple
      classes={{
        header: classes.layoutHeader,
        toolbar: "min-h-56 h-56 items-end",
      }}
      header={
        <div className="p-24 flex flex-1 flex-codisableRipple l items-center justify-center md:flex-row md:items-end">
          <div className="flex flex-1 flex-col items-center justify-center md:flex-row md:items-center md:justify-start">
            <motion.div animation="transition.expandIn" delay={300}>
              <Avatar
                className="w-96 h-96"
                src={
                  user.data.profilePic === undefined
                    ? "assets/images/avatars/profile.jpg"
                    : user.data.profilePic
                }
              />
            </motion.div>
            <motion.div animation="transition.slideLeftIn" delay={300}>
              <Typography
                className="md:mx-24 text-24 md:text-32 my-8 md:my-0"
                variant="h4"
                color="inherit"
              >
                {user.data.fullName}
              </Typography>
            </motion.div>
          </div>
        </div>
      }
      content={
        <div className="flex flex-col flex-1 p-8 md:ltr:pr-32 md:rtl:pl-32">
          <Grid>
            <Grid item className="grid grid-cols-3">
              <Grid item xs={4} className="pl-4">
                <Card className="w-full mb-16 rounded-8 ml-4 shadow" style={{ height: "96%" }}>
                  <AppBar position="static" elevation={0}>
                    <Toolbar className="px-8">
                      <Typography
                        variant="subtitle1"
                        color="inherit"
                        className="flex-1 px-12"
                      >
                        {t("personalInformation")}
                      </Typography>
                    </Toolbar>
                  </AppBar>

                  <CardContent>
                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="PersonalInformation" />} onReset={() => { }}>
                      <PersonalInformation />
                    </ErrorBoundary>
                  </CardContent>
                </Card>
              </Grid>

              {!user.doesNotUseOldRps &&
                <Grid item xs={4} className="pl-4">
                  <Card className="w-full mb-16 rounded-8 ml-4 shadow" style={{ height: "96%" }}>
                    <AppBar position="static" elevation={0}>
                      <Toolbar className="px-8">
                        <Typography
                          variant="subtitle1"
                          color="inherit"
                          className="flex-1 px-12"
                        >
                          {t("rpsAuthentication")}
                        </Typography>
                      </Toolbar>
                    </AppBar>
                    <CardContent>
                      <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="RpsAuthComponent" />} onReset={() => { }} >
                        <RpsAuthComponent />
                      </ErrorBoundary>
                    </CardContent>
                  </Card>
                </Grid>
              }

              {!user.doesNotUseOldRps &&
                <Grid item xs={4} className="pl-4">
                  <Card className="w-full mb-16 rounded-8 ml-4 shadow" style={{ height: "96%" }}>
                    <AppBar position="static" elevation={0}>
                      <Toolbar className="px-8">
                        <Typography
                          variant="subtitle1"
                          color="inherit"
                          className="flex-1 px-12"
                        >
                          {t("alertSoundSetting")}
                        </Typography>
                      </Toolbar>
                    </AppBar>

                    <CardContent>
                      <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="UserAlertSoundSetting" />} onReset={() => { }} >
                        <UserAlertSoundSetting />
                      </ErrorBoundary>
                    </CardContent>
                  </Card>
                </Grid>
              }

              {!user.doesNotUseOldRps &&
                <Grid item xs={4} className="pl-4">
                  <Card className="w-full mb-16 rounded-8 ml-4 shadow" style={{ height: "96%" }}>
                    <AppBar position="static" elevation={0}>
                      <Toolbar className="px-8">
                        <Typography
                          variant="subtitle1"
                          color="inherit"
                          className="flex-1 px-12"
                        >
                          {t("defaultlocationsetting")}
                        </Typography>
                      </Toolbar>
                    </AppBar>
                    <CardContent>
                      <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="UserDefaultLocationSetting" />} onReset={() => { }} >
                        <UserDefaultLocationSetting user={user.data} />
                      </ErrorBoundary>
                    </CardContent>
                  </Card>
                </Grid>
              }

              <Grid item xs={4} className="pl-4">
                <Card className="w-full mb-16 rounded-8 ml-4 shadow" style={{ height: "96%" }}>
                  <AppBar position="static" elevation={0}>
                    <Toolbar className="px-8">
                      <Typography
                        variant="subtitle1"
                        color="inherit"
                        className="flex-1 px-12"
                      >
                        {t("defaultMFAType")}
                      </Typography>
                    </Toolbar>
                  </AppBar>
                  <CardContent>
                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="UserDefaultMFATypeSettings" />} onReset={() => { }} >
                      <UserDefaultMFATypeSettings mfaType={(setDefaultAgency == undefined || setDefaultAgency.length == 0) ? "" : setDefaultAgency.mfaType} registerUser={false} />
                    </ErrorBoundary>
                  </CardContent>
                </Card>
              </Grid>
              {user.data.isSuperAdmin && setDefaultAgency !== undefined && (
                <Grid item xs={12} className="pl-4">
                  <Card className="w-full mb-16 rounded-8 ml-4 shadow" style={{ height: "96%" }}>
                    <AppBar position="static" elevation={0}>
                      <Toolbar className="px-8">
                        <Typography
                          variant="subtitle1"
                          color="inherit"
                          className="flex-1 px-12"
                        >
                          {t("defaultAgency")}
                        </Typography>
                      </Toolbar>
                    </AppBar>
                    <CardContent>
                      <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="UserDefaultAgencySetting" />} onReset={() => { }} >
                        <UserDefaultAgencySetting user={user.data} registerUser={false} defaultAgencyValue={(setDefaultAgency == undefined || setDefaultAgency.length == 0) ? "" : setDefaultAgency.defaultAgency} agencies={(setDefaultAgency === undefined || setDefaultAgency.length === 0) ? [] : setDefaultAgency.agencies} />
                      </ErrorBoundary>
                    </CardContent>
                  </Card>
                </Grid>
              )}
              <Grid item xs={4} className="pl-4">
                <Card className="w-full mb-16 rounded-8 ml-4 shadow" style={{ height: "96%" }}>
                  <AppBar position="static" elevation={0}>
                    <Toolbar className="px-8">
                      <Typography
                        variant="subtitle1"
                        color="inherit"
                        className="flex-1 px-12"
                      >
                        {t("defaultNCICSettings")}
                      </Typography>
                    </Toolbar>
                  </AppBar>
                  <CardContent>
                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="UserNCICSettings" />} onReset={() => { }} >
                      <UserNCICSettings />
                    </ErrorBoundary>
                  </CardContent>
                </Card>
              </Grid>


              {!user.doesNotUseOldRps &&
                <Grid item xs={4} className="pl-4">
                  <Card className="w-full mb-16 rounded-8 ml-4 shadow" style={{ height: "96%" }}>
                    <AppBar position="static" elevation={0}>
                      <Toolbar className="px-8">
                        <Typography
                          variant="subtitle1"
                          color="inherit"
                          className="flex-1 px-12"
                        >
                          {t("audibleToneForChatMessage")}
                        </Typography>
                      </Toolbar>
                    </AppBar>
                    <CardContent>
                      <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AudibleTone" />} onReset={() => { }} >
                        <ChatAudibleTone user={user.data} />
                      </ErrorBoundary>
                    </CardContent>
                  </Card>
                </Grid>
              }


            </Grid>
          </Grid>
        </div>
      }
    />
  );
}

export default ProfilePage;


