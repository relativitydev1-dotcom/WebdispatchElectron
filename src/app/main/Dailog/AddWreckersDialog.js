import React, {
  forwardRef,
  useRef,
  useImperativeHandle,
  useEffect,
} from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";

import Grid from "@mui/material/Grid";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

const AddWreckersDialog = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const [open, setOpen] = React.useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };
  useImperativeHandle(ref, () => ({
    openWrecker() {
      ClearAll();
      handleClickOpen();
    },
  }));
  const handleClose = () => {
    setOpen(false);
  };
  const formRef = useRef(null);
  const wrecker = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.wrecker.wreckerdata
  );
  const [WreckerCompany, setWreckerCompany] = React.useState("");
  const [City, setCity] = React.useState("");
  const [State, setState] = React.useState("");
  const [Zip, setZip] = React.useState("");

  const {
    control,
    setValue,
    formState,
    handleSubmit,
    reset,
    trigger,
    setError,
  } = useForm({
    mode: "onChange",
  });

  const { isValid, dirtyFields, errors } = formState;

  useEffect(() => {
    if (wrecker.length > 0) {
      setWreckerCompany(wrecker[0].WreckerCompany);
      setCity(wrecker[0].City);
      setState(wrecker[0].State);
      setZip(wrecker[0].Zip);
    } else {
      ClearAll();
    }
  }, [wrecker]);

  const ClearAll = () => {
    setWreckerCompany("");
    setCity("");
    setState("");
    setZip("");
  };

  return (
    <div>
      <Dialog
        fullWidth={true}
        maxWidth="md"
        open={open}
        onClose={handleClose}
        aria-labelledby="responsive-dialog-title"
      >
        <DialogTitle id="responsive-dialog-title">
          {t("WRECKERENTRY")}
        </DialogTitle>
        <DialogContent dividers>
          <form
            //onSubmit={handleSubmit(onSubmit)}
            ref={formRef}
          >
            <Grid container spacing={1}>
              <Grid item xs={12} sm={12} md={8} lg={6} xl={12} className="pb-8">
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      className="w-full"
                      type="text"
                      label={t("SEARCHWRECKER")}
                      // validations={{
                      //   minLength: 4
                      // }}
                      variant="outlined"
                      required
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={12} md={4} lg={4} xl={12}></Grid>
              <Grid container spacing={1}>
                <Grid item xs={12} sm={12} md={8} lg={6} xl={12}>
                  <Controller
                    name="WreckerCompany"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("TOWINGCOMPANY")}
                        //value={WreckerCompany}
                        // validations={{
                        //   minLength: 4
                        // }}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
              </Grid>
              <Grid container spacing={1} className="mb-4 mt-4">
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="Number"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("number")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="suffix"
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
                    name="Pre"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("preDir")}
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
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={1} xl={6}>
                  <Controller
                    name="Str"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("streetType")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="Post"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("postDir")}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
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
                <Grid item xs={12} sm={12} md={12} lg={1} xl={6}>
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
                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <Controller
                    name="City"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        name="City"
                        label={t("city")}
                        value={City}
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
                        value={State}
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
                        value={Zip}
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
              </Grid>
              <Grid container spacing={1} className="mt-4">
                <Grid item xs={12} sm={12} md={12} lg={8} xl={6}>
                  <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        label={t("additionalInformation")}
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
export default AddWreckersDialog;
