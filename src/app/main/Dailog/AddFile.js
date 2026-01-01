import React, { forwardRef, useRef, useImperativeHandle } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import { makeStyles } from "@mui/styles";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import IconButton from "@mui/material/IconButton";
import Icon from "@mui/material/Icon";
import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import { useTranslation } from 'react-i18next';

const useStyles = makeStyles((theme) => ({
  formControl: {
    margin: theme.spacing(1),
    minWidth: 120,
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
  },
  input: {
    display: "none",
  },
}));

const AddFile = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const classes = useStyles();
  const [open, setOpen] = React.useState(false);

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
    // defaultValues,
    // resolver: yupResolver(schema),
  });

  const { isValid, dirtyFields, errors } = formState;

  const handleClickOpenUpload = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };
  const formRef = useRef(null);

  useImperativeHandle(ref, () => ({
    openUpload() {
      handleClickOpenUpload();
    },
  }));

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
          {t("attachDocument")}
        </DialogTitle>
        <DialogContent dividers>
          <form
            //onSubmit={handleSubmit(onSubmit)}
            ref={formRef}
          >
            <Grid container spacing={1}>
              <Grid item xs={12} sm={12} md={8} lg={12} xl={12}>
                <input
                  className={classes.input}
                  id="contained-button-file"
                  multiple
                  type="file"
                />
                <label htmlFor="contained-button-file">
                  <Button
                    variant="contained"
                    //color="Primary"
                    component="span"
                    className={classes.button}
                    startIcon={<CloudUploadIcon />}
                    style={{ width: "100%" }}
                  >
                    {t("selectFiles")}
                  </Button>
                </label>
              </Grid>
              {t("additionalInformation")}:
              <Grid container spacing={1} className="mb-4 mt-4">
                <Grid item xs={12} sm={12} md={12} lg={12} xl={6}>

                  <Controller
                    name="Email"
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
          <IconButton>
            <Icon>call_end</Icon>
          </IconButton>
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

export default AddFile;
