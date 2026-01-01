import React, { forwardRef, useRef, useImperativeHandle } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import { makeStyles } from "@mui/styles";
import IconButton from "@mui/material/IconButton";
import Icon from "@mui/material/Icon";
import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import { useTranslation } from 'react-i18next';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { AddDispatchAttachment } from "../store/dispatchCallSlice";
import { showMessage } from "app/store/fuse/messageSlice";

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

const AddAttachments = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const classes = useStyles();
  const dispatch = useDispatch();
  const [open, setOpen] = React.useState(false);
  const [callId, setCallId] = React.useState();

  const fileUpload = useRef(null);
  const [preview, setPreview] = React.useState(null)
  const { control, setValue, formState, handleSubmit, reset, trigger, setError, getValues } = useForm({
    mode: 'onChange',
  });

  function onFileChange(e) {
    setValue("name", e.currentTarget.files[0].name);
    const objectUrl = URL.createObjectURL(e.currentTarget.files[0])
    setPreview(objectUrl)
  }

  const { isValid, dirtyFields, errors } = formState;

  const handleClickOpenUpload = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  function onSubmit(model) {
    if (fileUpload.current.files.length === 0) {
      return dispatch(showMessage({
        message: `Please choose a file.`, autoHideDuration: 1500,
        anchorOrigin: {
          vertical: 'top',
          horizontal: 'right'
        },
        variant: 'warning',
      }));
    }
    const file = fileUpload.current.files[0] ? fileUpload.current.files[0] : null;
    const formData = new FormData();
    formData.append("AttachFileName", model.name);
    formData.append("AttachDesc", model.description);
    formData.append("CallId", callId);
    formData.append("File", file);
    dispatch(AddDispatchAttachment(formData, callId))
    handleClose();

  }

  const formRef = useRef(null);

  useImperativeHandle(ref, () => ({
    openAddAttachment(selectedCall) {
      setCallId(selectedCall.callID)
      clearObject()
      setPreview(null)
      handleClickOpenUpload();
    },
  }));

  const clearObject = () => {
    reset({
      name: "",
      description: "",
    });
  }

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
            ref={formRef}
            // className="flex flex-col justify-center w-full"
            autoComplete="off"
            onSubmit={handleSubmit(onSubmit)}
          >
            <Grid container spacing={1}>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <input
                  type="file"
                  ref={fileUpload}
                  //accept="image/svg+xml"
                  style={{
                    padding: '13px',
                    border: '1px solid lightgray',
                    borderRadius: '4px',
                    // backgroundColor: 'antiquewhite',
                    cursor: 'pointer',
                    marginTop: '8px',
                    height: '53px',
                    width: '273px'
                  }}

                  onChange={(e) => onFileChange(e)}
                />

              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                {preview !== null &&
                  <img
                    src={preview}
                    width="50" height="50"></img>
                }
              </Grid>
            </Grid>

            <Grid container spacing={1} className="mb-4 mt-4">
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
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
                      disabled
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      className="w-full"
                      type="text"
                      label={t("description")}
                      variant="outlined"
                    />
                  )}
                />
              </Grid>
            </Grid>
            <DialogActions>
              <Button type="submit" color="primary" autoFocus variant="contained">
                {t('save')}
              </Button>
              <Button autoFocus onClick={handleClose} color="primary" variant="contained">
                {t('cancel')}
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
});

export default AddAttachments;
