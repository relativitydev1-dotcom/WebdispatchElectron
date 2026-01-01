import React, { forwardRef, useRef, useEffect, useImperativeHandle } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import { makeStyles } from "@mui/styles";
import { useSelector } from "react-redux";
import AutoSearch from "app/theme-layouts/shared-components/SearchBox/AutoSearch";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from 'react-hook-form';
import { TextField } from '@mui/material';
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";

const useStyles = makeStyles((theme) => ({
  formControl: {
    // margin: theme.spacing(1),
    minWidth: 120,
    width: "100%",
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
  },
}));

const AddLocation = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');

  const classes = useStyles();
  const [open, setOpen] = React.useState(false);

  const handleClickOpenLocation = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };
  const formRef = useRef(null);
  useImperativeHandle(ref, () => ({
    openLocation() {
      ClearAll();
      handleClickOpenLocation();
    },
  }));

  const location = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.location.locationdata
  );

  const [StreetNumber, setStreetNumber] = React.useState("");
  const [PreDir, setPreDir] = React.useState("");
  const [StreetName, setStreetName] = React.useState("");
  const [StreetType, setStreetType] = React.useState("");
  const [PostDir, setPostDir] = React.useState("");
  const [City, setCity] = React.useState("");
  const [State, setState] = React.useState("");
  const [Zip, setZip] = React.useState("");
  const [Latitude, setLatitude] = React.useState("");
  const [Longitude, setLongitude] = React.useState("");

  const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
    mode: 'onChange',
    // defaultValues,
    // resolver: yupResolver(schema),
  });

  const { isValid, dirtyFields, errors } = formState;
  useEffect(() => {
    if (location.length > 0) {
      setStreetNumber(location[0].StreetNumber);
      setPreDir(location[0].PreDir);
      setStreetName(location[0].StreetName);
      setStreetType(location[0].StreetType);
      setPostDir(location[0].PostDir);
      setCity(location[0].City);
      setState(location[0].State);
      setZip(location[0].Zip);
      setLatitude(location[0].Latitude);
      setLongitude(location[0].Longitude);
    } else {
      ClearAll();
    }
  }, [location]);

  const ClearAll = () => {
    setStreetNumber("");
    setPreDir("");
    setStreetName("");
    setStreetType("");
    setPostDir("");
    setCity("");
    setState("");
    setZip("");
    setLatitude("");
    setLongitude("");
  };

  return (
    <div>
      <Dialog
        fullWidth={true}
        maxWidth="md"
        // fullScreen={fullScreen}
        open={open}
        onClose={handleClose}
        aria-labelledby="responsive-dialog-title"
      // className="w-full"
      >
        <DialogTitle id="responsive-dialog-title">
          {t("locationEntryCaps")}
        </DialogTitle>
        <DialogContent dividers>
          <form ref={formRef}
          //onSubmit={handleSubmit(onSubmit)}
          >
            <Grid container spacing={1}>
              <Grid item xs={12} sm={12} md={8} lg={8} xl={12}>
                <ErrorBoundary 
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AutoSearch" />} 
                onReset={() => { }}>
                  <AutoSearch lable="searchForLocation" type="loc" />
                </ErrorBoundary>
              </Grid>
              <Grid item xs={12} sm={12} md={8} lg={8} xl={12}>
                <Controller
                  name="intersection"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      className="w-full"
                      type="text"
                      label={t("intersectionFreeform")}
                      // validations={{
                      //     minLength: 4
                      // }}
                      variant="outlined"
                      required
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={12} md={8} lg={4} xl={12}></Grid>
              {t("ADDRESS")}:
              <Grid container spacing={1} className="mb-4 mt-4">
                <Grid item xs={12} sm={12} md={12} lg={3} xl={6}>
                  <Controller
                    name="StreetNumber"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("streetNumber")}
                        //value={StreetNumber}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="Suffix"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("suffix")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>{" "}
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="Pre-dir"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("preDir")}
                        //value={PreDir}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={3} xl={6}>
                  <Controller
                    name="Street"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("streetName")}
                        variant="outlined"
                        //value={StreetName}
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="StrType"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("streetType")}
                        variant="outlined"
                        //value={StreetType}
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="Post Dir"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("postDir")}
                        variant="outlined"
                        //value={PostDir}
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={3} xl={6}>
                  <Controller
                    name="Building"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("building")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="UnitType"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("unittype")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="UnitID"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("unitId")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={3} xl={6}>
                  <Controller
                    name="City"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("city")}
                        variant="outlined"
                        //value={City}
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="State"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("state")}
                        variant="outlined"
                        //value={State}
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="Zip"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("zip")}
                        variant="outlined"
                        //value={Zip}
                        required
                      />
                    )}
                  />
                </Grid>
              </Grid>
              {t("LOCATION")}:
              <Grid container spacing={1} className="mt-4">
                <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                  <Controller
                    name="Longitude"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("longitude")}
                        variant="outlined"
                        //value={Longitude}
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                  <Controller
                    name="Latitude"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("latitude")}
                        variant="outlined"
                        //value={Latitude}
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={5} xl={6}>
                  <FormControl
                    variant="outlined"
                    className={classes.formControl}
                  >
                    <InputLabel id="demo-simple-select-outlined-label">
                      {t("locationTags")}
                    </InputLabel>
                    <Select
                      labelId="demo-simple-select-outlined-label"
                      id="demo-simple-select-outlined"
                      label={t("locationTags")}
                    >
                      <MenuItem value="">
                        <em>{t("locationTags")}</em>
                      </MenuItem>
                      <MenuItem value={10}>{t("location1")}</MenuItem>
                      <MenuItem value={20}>{t("location2")}</MenuItem>
                      <MenuItem value={30}>{t("location3")}</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Grid>
          </form>
        </DialogContent>
        <DialogActions>
          <Button
            autoFocus
            onClick={handleClose}
            color="primary"
            variant="contained"
          >
            {t("cancel")}
          </Button>
          <Button
            onClick={handleClose}
            color="primary"
            autoFocus
            variant="contained"
          >
            {t("save")}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
});

export default AddLocation;
