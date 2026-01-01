import React, { useRef, useState, useEffect, useMemo } from "react";
import Grid from "@mui/material/Grid";
import { useSelector } from "react-redux";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import {
  isEmptyOrNull,
  ncicLogin,
  checkNcicSession,
  ncicLoginNew,
} from "../../utils/utils";
import { useTranslation } from "react-i18next";
import {
  VehicleSearchByVin,
  VehicleSearchLicense,
  setNcicVehicleTimer,
  setNcicncicvehiclSucees,
} from "../../store/personSlice";
import { useDispatch } from "react-redux";
import { Controller, useForm } from "react-hook-form";
import { TextField, Button, DialogActions } from "@mui/material";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../../SharedComponents/ErrorPage/ErrorPage";
import AddNcicToken from "../../Dailog/AddNcicToken";
import ChangeNcicPasswordDialog from "../../Dailog/ChangeNcicPasswordDialog";
import {
  dispatchLoader,
  dispatchLoaderFalse,
  dispatchVehicleLoader,
  showNcicFailMessage,
  showNcicSuccessMessage,
} from "../../store/dispatchCallSlice";
import FormTextField from "../../SharedComponents/SharedFormFields/FormTextField";

const NCICVehicleSearchForm = ({ onClose = () => {}, callId, incidentId }) => {
  const { t } = useTranslation("languageConfig");
  const dispatch = useDispatch();

  const user = useSelector(({ auth }) => auth.user);
  const ncicVehicleTimer = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.person.ncicVehicleTimer
  );
  const ncicvehiclSucees = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.person.ncicvehiclSucees
  );

  const { control, handleSubmit, reset } = useForm({
    mode: "onChange",
  });

  const formRef = useRef(null);
  const AddNcicTokenRef = useRef();
  const changePasswordDialogRef = useRef();
  const firstFieldRef = useRef();
  const currentRPSUserDetails = useMemo(() => {
    const stored = localStorage.getItem("RPSUserDetails");
    return stored ? JSON.parse(stored) : null;
  }, []);

  const [finalData, setFinalData] = useState(null);
  const [ncicUserName, setNcicUserName] = useState(user.data.ncicUserName);
  const [ncicPassword, setNcicPassword] = useState(user.data.ncicPassword);
  const [searchFilter, setSearchFilter] = useState("LN");

  useEffect(() => {
    if (ncicVehicleTimer) {
      dispatch(setNcicVehicleTimer(false)); // Stop the timer in both cases
    }
  }, [ncicVehicleTimer, dispatch]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      firstFieldRef.current?.focus();
    }, 500);

    return () => clearTimeout(timeout);
  }, [searchFilter]);

  useEffect(() => {
    if (ncicvehiclSucees && finalData) {
      const data = {
        SessionID: localStorage.getItem("ncicSessionID"),
        RPSUserID: finalData.rmdUserID,
        SessionStartDate: "",
        MessageType: 2,
        NCICAPIPasswordNew: ncicPassword,
        FromEntry: "NCICEntry",
        SearchType: searchFilter === "LN" ? 3 : 2,
        MobileWeb: "W",
        CallID: finalData.callId,
      };

      const action =
        searchFilter === "LN" ? VehicleSearchLicense : VehicleSearchByVin;
      dispatch(action(finalData, data));

      onClose();
      clear();
    }
  }, [ncicvehiclSucees]);

  async function callNcicDetails(model) {
    dispatch(dispatchLoader());
    dispatch(dispatchVehicleLoader(true));
    const baseData = {
      SessionID: "",
      AgencyCode: user.data?.defaultAgency,
      rmdUserID: currentRPSUserDetails?.RPSUserID?.toString() || "0",
      RMDUser: currentRPSUserDetails?.userName || "",
      VehicleYear: model.Year || "",
      VehicleMake: model.Make || "",
      LicenseNum: model.LicenseNum || "",
      LicenseState: model.LicenseState || "",
      LicenseYear: model.LicenseYear || "",
      LicenseType: model.LicenseType || "",
      callId,
      incidentId,
    };

    setFinalData(
      searchFilter === "LN"
        ? baseData
        : { ...baseData, VIN: model.VINNumber || "" }
    );

    const sessionid =
      localStorage.getItem("ncicSessionID") === null
        ? null
        : localStorage.getItem("ncicSessionID");
    if (sessionid === null) {
      // -------check if the NCIC device token is required before proceeding.
      if (user.data.isNCICTokenRequired) {
        // ----If the device token is required, open a dialog to enter the NCIC device token and click the OK button.
        AddNcicTokenRef.current.openNcicDialog();
      } else {
        // ---NCIC login without a device token.
        await ncicLoginCall(ncicPassword);
      }
    } else {
      const response = await checkNcicSession(sessionid);
      if (response.isSuccess) {
        if (response.data.SessionLoggedIn === false) {
          if (user.data.isNCICTokenRequired) {
            AddNcicTokenRef.current.openNcicDialog();
          } else {
            // ---NCIC login without a device token.
            await ncicLoginCall(ncicPassword);
          }
        } else {
          dispatch(setNcicncicvehiclSucees(true));
        }
      }
    }
    dispatch(dispatchLoaderFalse());
    dispatch(dispatchVehicleLoader(false));
  }

  const ncicLoginCall = async (ncicPassword, newPassword = "") => {
    const response = await ncicLoginNew(
      ncicUserName,
      ncicPassword,
      user.data,
      newPassword
    );
    if (response.isSuccess) {
      localStorage.setItem("ncicSessionID", response.data.sessionID);
      dispatch(showNcicSuccessMessage(response.data.ResponseMessage));
      dispatch(setNcicncicvehiclSucees(true));
    } else {
      // Check if password has expired
      dispatch(showNcicFailMessage(response.data.ResponseMessage));
      dispatch(setNcicncicvehiclSucees(false));
      if (response.isExpire) {
        // Open change password dialog
        await changePasswordDialogRef.current.openDialog(ncicPassword);
      }
    }
  };

  const handlePasswordChange = async (currentPassword, newPassword) => {
    // Call ncicLoginNew with the new password
    await ncicLoginCall(currentPassword, newPassword);
  };

  function onSubmit(model) {
    callNcicDetails(model);
  }

  function clear() {
    reset({
      Year: "",
      Make: "",
      Model: "",
      Color: "",
      ST: "",
      TagNumber: "",
      LicenseNum: "",
      LicenseState: "",
      LicenseYear: "",
      LicenseType: "",
      VINNumber: "",
    });
    setFinalData(null);
  }

  const getToken = async (token) => {
    //	If the user uses a security token, then the password passed to this function will be the combination of the static password and the current token code
    //Example – static password is "1234", current device token code is "123456"
    //	The password passed into the function should be "1234123456"
    const ncicPasswordWithDeviceToken = ncicPassword.concat(token.trim());
    await ncicLoginCall(ncicPasswordWithDeviceToken);
  };

  const handleSearchChange = (event) => {
    setFinalData(null);
    setSearchFilter(event.target.value);
  };

  return (
    <>
      <form ref={formRef} autoComplete="off">
        <Grid container spacing={1}>
          <Grid container spacing={1} className="mb-4 mt-4">
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <Controller
                name="vehicleSearchType"
                control={control}
                render={({ field }) => (
                  <FormControl>
                    <RadioGroup
                      {...field}
                      row
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      value={searchFilter}
                      onChange={handleSearchChange}>
                      <FormControlLabel
                        value="LN"
                        control={<Radio />}
                        label={t("searchByLicenseNumber")}
                      />
                      <FormControlLabel
                        value="VIN"
                        control={<Radio />}
                        label={t("searchByVINNumber")}
                      />
                    </RadioGroup>
                  </FormControl>
                )}
              />
            </Grid>
            {searchFilter === "LN" && (
              <>
                <FormTextField
                  control={control}
                  name={"LicenseNum"}
                  label={t("licenseNumber")}
                  inputRef={firstFieldRef}
                  gridProps={{ xs: 12, sm: 12, md: 12 }}
                />
                <FormTextField
                  control={control}
                  name={"LicenseState"}
                  label={t("licenseState")}
                  gridProps={{ xs: 12, sm: 12, md: 12 }}
                />
                <FormTextField
                  control={control}
                  name={"LicenseYear"}
                  label={t("licenseYear")}
                  gridProps={{ xs: 12, sm: 12, md: 12 }}
                />
                <FormTextField
                  control={control}
                  name={"LicenseType"}
                  label={t("licenseType")}
                  gridProps={{ xs: 12, sm: 12, md: 12 }}
                />
              </>
            )}

            {searchFilter === "VIN" && (
              <>
                <FormTextField
                  control={control}
                  name={"VINNumber"}
                  label={t("vinNumber")}
                  inputRef={firstFieldRef}
                  gridProps={{ xs: 12, sm: 12, md: 12 }}
                />
                <FormTextField
                  control={control}
                  name={"Year"}
                  label={t("year")}
                  gridProps={{ xs: 12, sm: 12, md: 12 }}
                />
                <FormTextField
                  control={control}
                  name={"Make"}
                  label={t("make")}
                  gridProps={{ xs: 12, sm: 12, md: 12 }}
                />
              </>
            )}
          </Grid>
        </Grid>
        <DialogActions>
          <Button
            onClick={handleSubmit(onSubmit)}
            color="primary"
            autoFocus
            variant="contained">
            {t("search")}
          </Button>
          <Button
            autoFocus
            onClick={onClose}
            color="primary"
            variant="contained">
            {t("cancel")}
          </Button>
        </DialogActions>
      </form>

      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="AddNcicToken" />
        )}
        onReset={() => {}}>
        <AddNcicToken ref={AddNcicTokenRef} passToken={getToken} />
      </ErrorBoundary>

      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="ChangeNcicPasswordDialog" />
        )}
        onReset={() => {}}>
        <ChangeNcicPasswordDialog
          ref={changePasswordDialogRef}
          onSave={handlePasswordChange}
          disableCurrentPassword={true}
        />
      </ErrorBoundary>
    </>
  );
};

export default NCICVehicleSearchForm;
