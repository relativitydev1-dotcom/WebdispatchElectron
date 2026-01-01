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

const AddOrganization = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const classes = useStyles();
  const [open, setOpen] = React.useState(false);

  const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
    mode: 'onChange',
    // defaultValues,
    // resolver: yupResolver(schema),
  });

  const { isValid, dirtyFields, errors } = formState;

  const handleClickOpenOrganization = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };
  const formRef = useRef(null);
  useImperativeHandle(ref, () => ({
    openOrganization() {
      ClearAll();
      handleClickOpenOrganization();
    },
  }));
  const organization = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.organization.organizationdata
  );

  const [OrganizationName, setOrganizationName] = React.useState("");
  const [StreetName, setStreetName] = React.useState("");
  const [StreetType, setStreetType] = React.useState("");
  const [Zip, setZip] = React.useState("");
  const [City, setCity] = React.useState("");
  const [State, setState] = React.useState("");
  const [PreDir, setPreDir] = React.useState("");
  const [PostDir, setPostDir] = React.useState("");

  useEffect(() => {
    if (organization.length > 0) {
      setOrganizationName(organization[0].OrganizationName);
      setStreetName(organization[0].OrganizationAddress[0].StreetName);
      setStreetType(organization[0].OrganizationAddress[0].StreetType);
      setZip(organization[0].OrganizationAddress[0].Zip);
      setCity(organization[0].OrganizationAddress[0].City);
      setState(organization[0].OrganizationAddress[0].State);
      setPreDir(organization[0].OrganizationAddress[0].PreDir);
      setPostDir(organization[0].OrganizationAddress[0].PostDir);
    } else {
      ClearAll();
    }
  }, [organization]);

  const ClearAll = () => {
    setOrganizationName("");
    setStreetName("");
    setStreetType("");
    setZip("");
    setCity("");
    setState("");
    setPreDir("");
    setPostDir("");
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
          {t("organizationEntryCaps")}
        </DialogTitle>
        <DialogContent dividers>
          <form ref={formRef} >
            <Grid container spacing={1}>
              <Grid item xs={12} sm={12} md={8} lg={8} xl={12}>
                <ErrorBoundary
                  FallbackComponent={(props) => <ErrorPage {...props} componentName="AutoSearch" />}
                  onReset={() => { }}>
                  <AutoSearch lable="SEARCHFORORGANISATION" type="org" />
                </ErrorBoundary>
              </Grid>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <Controller
                  name="OrganizationName"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      className="w-full"
                      type="text"
                      label={t("organizationName")}
                      variant="outlined"
                      required
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={12} md={8} lg={4} xl={12}>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      className="w-full"
                      type="text"
                      label={t("organizationType")}
                      variant="outlined"
                      required
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={12} md={12} lg={8} xl={12}>
                <Controller
                  name="Notes"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      className="w-full"
                      type="text"
                      label={t("narrative")}
                      validations={{
                        minLength: 4,
                      }}
                      variant="outlined"
                      required
                    />
                  )}
                />
              </Grid>
              {t("primaryLocation")}:
              <Grid container spacing={1} className="mb-4 mt-4">
                <Grid item xs={12} sm={12} md={12} lg={3} xl={6}>
                  <Controller
                    name="Number"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("NUMBER")}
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
                        //value={StreetName}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="StreetType"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("streetType")}
                        //value={StreetType}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="PostDir"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("postDir")}
                        //value={PostDir}
                        variant="outlined"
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
                        label={t("unitType")}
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
                        //value={City}
                        variant="outlined"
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
                        //value={State}
                        variant="outlined"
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
                        //value={Zip}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
              </Grid>
              {t("PRIMARYCONTACT")}:
              <Grid container spacing={1} className="mt-4">
                <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("name")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                  <Controller
                    name="title"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("title")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <FormControl
                    variant="outlined"
                    className={classes.formControl}
                  >
                    <InputLabel id="demo-simple-select-outlined-label">
                      {t("type")}
                    </InputLabel>
                    <Select
                      labelId="demo-simple-select-outlined-label"
                      id="demo-simple-select-outlined"
                      label={t("type")}
                    >
                      <MenuItem value="">
                        <em>{t("type")}</em>
                      </MenuItem>
                      <MenuItem value={10}>{t("type1")}</MenuItem>
                      <MenuItem value={20}>{t("type2")}</MenuItem>
                      <MenuItem value={30}>{t("type3")}</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={4} xl={6}>
                  <Controller
                    name="Phone"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("phone")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("email")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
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

export default AddOrganization;
