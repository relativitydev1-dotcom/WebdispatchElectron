import React, { useRef, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import "./NCICPersonSearchForm.css";
import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import { ErrorBoundary } from "react-error-boundary";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import {
  dispatchLoader,
  dispatchLoaderFalse,
  dispatchPersonLoader,
  showNcicFailMessage,
  showNcicSuccessMessage,
} from "../../store/dispatchCallSlice";
import AddNcicToken from "../../Dailog/AddNcicToken";
import { checkNcicSession, ncicLoginNew } from "../../utils/utils";
import {
  setNCICPersonSearchSucees,
  PersonSearchByName,
  PersonSearchByDL,
} from "../../store/personSlice";
import ErrorPage from "../../SharedComponents/ErrorPage/ErrorPage";
import FormTextField from "../../SharedComponents/SharedFormFields/FormTextField";
import { showMessage } from "app/store/fuse/messageSlice";
import ChangeNcicPasswordDialog from "../../Dailog/ChangeNcicPasswordDialog";

const NCICPersonSearchForm = ({ handleCancel, callId, incidentId }) => {
  const { t } = useTranslation("languageConfig");
  const dispatch = useDispatch();
  const formRef = useRef(null);
  const changePasswordDialogRef = useRef();
  const AddNcicTokenRef = useRef();

  const user = useSelector(({ auth }) => auth.user);
  const ncicPersonSearchSuccess = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.person.ncicPersonSearchSucess
  );
  const currentRPSUserDetails = JSON.parse(
    localStorage.getItem("RPSUserDetails")
  );

  const { control, handleSubmit, reset } = useForm({
    mode: "onChange",
  });

  const [gender, setGender] = React.useState("M");
  const [searchFilter, setSearchFilter] = React.useState("NM");
  const [date, setDate] = useState(null);
  const [finalData, setFinalData] = React.useState(null);
  const [ncicUserName, setNcicUserName] = React.useState(
    user.data.ncicUserName
  );
  const [ncicPassword, setNcicPassword] = React.useState(
    user.data.ncicPassword
  );

  useEffect(() => {
    if (ncicPersonSearchSuccess) {
      if (searchFilter !== "") {
        //For Search Log
        const data = {
          SessionID: localStorage.getItem("ncicSessionID"),
          RPSUserID: finalData.rmdUserID,
          SessionStartDate: "",
          MessageType: 2,
          NCICAPIPasswordNew: ncicPassword,
          FromEntry: "NCICEntry",
          SearchType: 0,
          MobileWeb: "W",
          callId: finalData.callId,
          incidentId: finalData.incidentId,
        };
        if (searchFilter === "NM") {
          data.SearchType = 0;
          dispatch(PersonSearchByName(finalData, data));
        } else if (searchFilter === "DL") {
          data.SearchType = 1;
          dispatch(PersonSearchByDL(finalData, data));
        }
        clear();
        handleClear();
        setFinalData(null);
      }
    }
  }, [ncicPersonSearchSuccess]);

  function clear() {
    reset({
      driversLicenseNo: "",
      name: "",
      DL: "",
      DLState: "",
      LastName: "",
      FirstName: "",
      MiddleName: "",
      gender: "",
    });
    setDate(null);
    setGender("M");
  }

  const handleClear = () => {
    clear();
    handleCancel();
  };

  function formatDateToYYYYMMDD(date) {
    // Ensure the date is valid
    const result = {};
    if (!(date instanceof Date) || isNaN(date.getTime())) {
      result.date = "";
      result.isDateValid = false;
      return result;
    }

    // Get the year, month, and day from the date
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-based
    const day = String(date.getDate()).padStart(2, "0"); // Day of the month

    // Format as YYYYMMDD
    result.date = `${year}${month}${day}`;
    result.isDateValid = true;
    return result;
  }

  const checkSession = async () => {
    const sessionid = localStorage.getItem("ncicSessionID") ?? null;
    if (sessionid === null) {
      // Check if the NCIC device token is required
      if (user.data.isNCICTokenRequired) {
        AddNcicTokenRef.current.openNcicDialog();
      } else {
        await ncicLoginCall(ncicPassword);
      }
    } else {
      const response = await checkNcicSession(sessionid);
      if (response.isSuccess) {
        if (response.data.SessionLoggedIn === false) {
          if (user.data.isNCICTokenRequired) {
            AddNcicTokenRef.current.openNcicDialog();
          } else {
            await ncicLoginCall(ncicPassword);
          }
        } else {
          await dispatch(setNCICPersonSearchSucees(true));
        }
      }
    }
  };

  async function callNcicDetails(model) {
    dispatch(dispatchLoader());
    dispatch(dispatchPersonLoader(true));
    const formattedDate = formatDateToYYYYMMDD(date);

    // For DL search, we don't need to validate the date
    if (searchFilter === "DL") {
      // For DL search, we don't need date validation
      setFinalData({
        AgencyCode: user?.data?.defaultAgency,
        rmdUserID: currentRPSUserDetails?.RPSUserID?.toString() ?? "0",
        RMDUser: currentRPSUserDetails?.userName ?? "",
        DL: model.driversLicenseNo ?? "",
        DLState: model.DLState ?? "",
        callId: callId,
        incidentId: incidentId,
      });

      // Process NCIC session for DL search
      await checkSession();
    } else if (searchFilter === "NM") {
      // For NM search, we need to validate the date
      if (formattedDate.isDateValid) {
        // Date is valid for NM search
        setFinalData({
          AgencyCode: user.data?.defaultAgency,
          rmdUserID: currentRPSUserDetails?.RPSUserID?.toString() ?? "0",
          RMDUser: currentRPSUserDetails?.userName ?? "",
          LastName: model.LastName ?? "",
          FirstName: model.FirstName ?? "",
          MiddleName: model.MiddleName ?? "",
          gender: gender,
          Sex: gender,
          DOB: formattedDate.date,
          callId: callId,
          incidentId: incidentId,
        });

        // Process NCIC session for NM search
        await checkSession();
      } else {
        // Show date validation warning only for Name search (NM)
        dispatch(
          showMessage({
            message:
              "Please ensure the date of birth is in the MM/dd/yyyy format.",
            autoHideDuration: 6000,
            anchorOrigin: {
              vertical: "top",
              horizontal: "center",
            },
            variant: "warning",
          })
        );
      }
    }
    dispatch(dispatchPersonLoader(false));
    dispatch(dispatchLoaderFalse());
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
      dispatch(setNCICPersonSearchSucees(true));
    } else {
      dispatch(showNcicFailMessage(response.data.ResponseMessage));
      dispatch(setNCICPersonSearchSucees(false));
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

  const getToken = async (token) => {
    //	If the user uses a security token, then the password passed to this function will be the combination of the static password and the current token code
    //Example – static password is "1234", current device token code is "123456"
    //	The password passed into the function should be "1234123456"
    const ncicPasswordWithDeviceToken = ncicPassword.concat(token.trim());
    await ncicLoginCall(ncicPasswordWithDeviceToken);
  };

  function onSubmit(model) {
    callNcicDetails(model);
  }

  const handleGenderChange = (event) => {
    setGender(event.target.value);
  };

  const handleSearchChange = (event) => {
    setFinalData(null);
    setSearchFilter(event.target.value);
  };

  const handledate = (event) => {
    setDate(event);
  };

  return (
    <div>
      <form
        ref={formRef}
        className="flex flex-col justify-center w-full"
        autoComplete="off">
        <Grid container spacing={1} className="mb-0 mt-0">
          <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
            <Controller
              name="gender"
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
                      value="NM"
                      control={<Radio />}
                      label={t("searchByName")}
                    />
                    <FormControlLabel
                      value="DL"
                      control={<Radio />}
                      label={t("searchByDL")}
                    />
                  </RadioGroup>
                </FormControl>
              )}
            />
          </Grid>
          {searchFilter === "DL" && (
            <>
              <FormTextField
                control={control}
                name={`driversLicenseNo`}
                label={t("driversLicenseNo")}
                gridProps={{ xs: 12, sm: 12, md: 12 }}
              />
              <FormTextField
                control={control}
                name={`DLState`}
                label={t("state")}
                gridProps={{ xs: 12, sm: 12, md: 12 }}
              />
            </>
          )}

          {searchFilter === "NM" && (
            <>
              <FormTextField
                control={control}
                name={`FirstName`}
                label={t("firstName")}
                gridProps={{ xs: 12, sm: 12, md: 12 }}
              />
              <FormTextField
                control={control}
                name={`MiddleName`}
                label={t("middleName")}
                gridProps={{ xs: 12, sm: 12, md: 12 }}
              />
              <FormTextField
                control={control}
                name={`LastName`}
                label={t("lastName")}
                gridProps={{ xs: 12, sm: 12, md: 12 }}
              />

              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <FormControl>
                      <FormLabel id="demo-row-radio-buttons-group-label">
                        {t("gender")}
                      </FormLabel>
                      <RadioGroup
                        {...field}
                        row
                        aria-labelledby="demo-row-radio-buttons-group-label"
                        value={gender}
                        onChange={handleGenderChange}>
                        <FormControlLabel
                          value="F"
                          control={<Radio />}
                          label={t("female")}
                        />
                        <FormControlLabel
                          value="M"
                          control={<Radio />}
                          label={t("male")}
                        />
                      </RadioGroup>
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <DesktopDatePicker
                  name="DateOfBirth"
                  label={t("dateOfBirth")}
                  inputFormat="MM/dd/yyyy"
                  defaultDate={" "}
                  value={date}
                  onChange={handledate}
                  renderInput={(field) => <TextField {...field} />}
                />
              </Grid>
            </>
          )}
        </Grid>
        <Grid container spacing={1} className="mb-0">
          <Grid
            item
            xs={12}
            sm={12}
            md={12}
            lg={12}
            xl={12}
            className="float-right">
            <div className="float-right">
              <Button
                onClick={handleSubmit(onSubmit)}
                // type="submit"
                variant="contained"
                color="primary"
                className="normal-case m-16 dialogButtonCls"
                aria-label="UPDATE">
                {t("search")}
              </Button>
              <Button
                onClick={handleClear}
                autoFocus
                color="primary"
                className="m-4 dialogButtonCls"
                variant="contained">
                {t("clear")}
              </Button>
            </div>
          </Grid>
        </Grid>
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
    </div>
  );
};

export default NCICPersonSearchForm;
