import React, { forwardRef, useRef, useImperativeHandle, useEffect, } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import { makeStyles } from "@mui/styles";
import IconButton from "@mui/material/IconButton";
import { checkNcicSession, isEmptyOrNull, ncicLogin, ncicLoginNew } from "../utils/utils";
import { useTranslation } from "react-i18next";
import { queryArticleSearch, setNCICArticleSearchSucees } from "../store/personSlice";
import Typography from "@mui/material/Typography";
import { useSelector, useDispatch } from "react-redux";
import Icon from "@mui/material/Icon";
import "./dialogStyle.css";
import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";
import AddNcicToken from "./AddNcicToken";
import { dispatchLoader, dispatchLoaderFalse, showNcicFailMessage, showNcicSuccessMessage } from "../store/dispatchCallSlice";
import ChangeNcicPasswordDialog from "./ChangeNcicPasswordDialog";

const useStyles = makeStyles((theme) => ({
  formControl: {
    minWidth: 120,
    width: "100%",
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
  },
}));

const QueryArticleSearch = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const [open, setOpen] = React.useState(false);
  const classes = useStyles();
  const AddNcicTokenRef = useRef();
  const articleFieldRef = useRef();
  const changePasswordDialogRef = useRef();

  const dispatch = useDispatch();

  const user = useSelector(({ auth }) => auth.user);
  const ncicArticleSearchSucess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicArticleSearchSucess);
  const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));

  const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({
    mode: "onChange",
  });

  const [finalData, setFinalData] = React.useState(null);
  const [token, setToken] = React.useState("");
  const [ncicUserName, setNcicUserName] = React.useState(user.data.ncicUserName);
  const [ncicPassword, setNcicPassword] = React.useState(user.data.ncicPassword);

  const handleClickOpen = () => {
    setOpen(true);
  };

  useImperativeHandle(ref, () => ({
    openArticleSearch() {
      handleClickOpen();
    },
  }));

  const formRef = useRef(null);

  const handleClose = () => {
    clear();
    setOpen(false);
  };

  async function callNcicDetails(model) {
    dispatch(dispatchLoader())
    setFinalData({
      articleType: !isEmptyOrNull(model.articletype)
        ? model.articletype.trim()
        : "",
      ownerAppiledNumber: !isEmptyOrNull(model.ownerAppiledNumber)
        ? model.ownerAppiledNumber.trim()
        : "",
      serialNumber: !isEmptyOrNull(model.serialNumber)
        ? model.serialNumber.trim()
        : "",
      NCICNumber: "",
      SessionID: "",
      AgencyCode: user.data?.defaultAgency,
      rmdUserID: currentRPSUserDetails !== null ? currentRPSUserDetails.RPSUserID.toString() : "0",
      RMDUser: currentRPSUserDetails !== null ? currentRPSUserDetails.userName : "",
    })
    const sessionid = localStorage.getItem("ncicSessionID") === null ? null : localStorage.getItem("ncicSessionID");
    if (sessionid === null) {
      // -------check if the NCIC device token is required before proceeding.
      if (user.data.isNCICTokenRequired) {
        // ----If the device token is required, open a dialog to enter the NCIC device token and click the OK button.
        AddNcicTokenRef.current.openNcicDialog();
      }
      else {
        // ---NCIC login without a device token.
        await ncicLoginCall(ncicPassword);
      }
    } else {
      const response = await checkNcicSession(sessionid);
      if (response.isSuccess) {
        if (response.data.SessionLoggedIn === false) {
          if (user.data.isNCICTokenRequired) {
            AddNcicTokenRef.current.openNcicDialog();
          }
          else {
            // ---NCIC login without a device token.
            await ncicLoginCall(ncicPassword);
          }
        }
        else {
          dispatch(setNCICArticleSearchSucees(true));

        }
      }
    }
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
      dispatch(showNcicSuccessMessage(response.data.ResponseMessage))
      dispatch(setNCICArticleSearchSucees(true));
    } else {
      dispatch(showNcicFailMessage(response.data.ResponseMessage))
      dispatch(setNCICArticleSearchSucees(false));
      if (response.isExpire) {
        // Open change password dialog
        await changePasswordDialogRef.current.openDialog(ncicPassword);
      }
    }
  }

  const handlePasswordChange = async (currentPassword, newPassword) => {
    // Call ncicLoginNew with the new password
    await ncicLoginCall(currentPassword, newPassword);
  };

  function onSubmit(model) {
    callNcicDetails(model);
    handleClose()
    clear();
  }

  const getToken = async (token) => {
    debugger;
    setToken(token)
    //	If the user uses a security token, then the password passed to this function will be the combination of the static password and the current token code
    //Example – static password is "1234", current device token code is "123456"
    //	The password passed into the function should be "1234123456"
    const ncicPasswordWithDeviceToken = ncicPassword.concat(token.trim());
    await ncicLoginCall(ncicPasswordWithDeviceToken);
  }


  function clear() {
    reset({
      ownerAppiledNumber: "",
      serialNumber: "",
    });
  }

  useEffect(() => {
    handleClose()
    if (ncicArticleSearchSucess && !isEmptyOrNull(finalData)) {
      const data = {
        SessionID: localStorage.getItem("ncicSessionID"),
        RPSUserID: finalData.rmdUserID,
        SessionStartDate: "",
        MessageType: 2,
        NCICAPIPasswordNew: ncicPassword,
        FromEntry: "NCICEntry",
        SearchType: 7,
        MobileWeb: "W",
        CallID: 0,
      }
      dispatch(queryArticleSearch(finalData, data))
      clear();
      setToken("");

      setFinalData(null);
    }
  }, [ncicArticleSearchSucess]);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        if (articleFieldRef.current) {
          articleFieldRef.current.focus();
        }
      }, 200);
    }
  }, [open, articleFieldRef]);

  return (
    <div>
      <Dialog
        fullWidth={true}
        maxWidth="md"
        open={open}
        aria-labelledby="responsive-dialog-title"
        disableEnforceFocus
      >
        <IconButton
          onClick={handleClose}
          aria-label="show more"
          className="closeButton"
        >
          <Icon>close</Icon>
        </IconButton>

        <DialogTitle id="responsive-dialog-title">
          {t("queryArticle")}
        </DialogTitle>

        <Typography className="modelContentDiv">
          <DialogContent dividers>
            <form
              ref={formRef}
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col justify-center w-full"
              autoComplete="off"
            >
              <Grid container spacing={1} className="mb-4 mt-4">
                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                  <Controller
                    name="articletype"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("articleType")}
                        variant="outlined"
                        inputRef={articleFieldRef}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                  <Controller
                    name="ownerAppiledNumber"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("ownerAppliedNumber")}
                        variant="outlined"
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                  <Controller
                    name="serialNumber"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("serialNumber")}
                        variant="outlined"
                      />
                    )}
                  />
                </Grid>
              </Grid>

              <DialogActions>
                <Button
                  type="submit"
                  color="primary"
                  autoFocus
                  variant="contained"
                >
                  {t("search")}
                </Button>
                <Button
                  autoFocus
                  onClick={handleClose}
                  color="primary"
                  variant="contained"
                >
                  {t("cancel")}
                </Button>

              </DialogActions>

            </form>
          </DialogContent>
        </Typography>
      </Dialog>
      <ErrorBoundary
        FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNcicToken" />} onReset={() => { }}>
        <AddNcicToken ref={AddNcicTokenRef} passToken={getToken} />
      </ErrorBoundary>
      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="ChangeNcicPasswordDialog" />
        )}
        onReset={() => { }}>
        <ChangeNcicPasswordDialog
          ref={changePasswordDialogRef}
          onSave={handlePasswordChange}
          disableCurrentPassword={true}
        />
      </ErrorBoundary>
    </div>
  );
});

export default QueryArticleSearch;