import React, { forwardRef, useRef, useImperativeHandle } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Formsy from 'formsy-react';
import Grid from '@mui/material/Grid';
import { useTranslation } from 'react-i18next';
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import "./dialogStyle.css";

const controlStyle = { padding: 0, width: '850px', height: '500px' };
const controlStyleAudio = { padding: 0, width: '305px', height: '50px', };

const ViewAttachmentsDlg = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const [open, setOpen] = React.useState(false);
  const [Data, setData] = React.useState('');
  const [Type, setType] = React.useState('');
  const [Name, setName] = React.useState('');
  const handleClickOpen = () => {
    setOpen(true);
  };
  useImperativeHandle(ref, () => ({
    openViewImageDialog(data, name, extension) {
      setData(data);
      setName(name)
      setType(extension)
      handleClickOpen()
    }
  }))
  const handleClose = () => {
    setOpen(false);
  };
  const formRef = useRef(null);


  return (
    <div>
      <Dialog
        fullWidth={true}
        maxWidth='md'
        open={open}
        onClose={handleClose}
        aria-labelledby="responsive-dialog-title"
      >
        <DialogTitle id="responsive-dialog-title">{Name}</DialogTitle>
        <IconButton
          onClick={handleClose}
          aria-label="show more"
          className="closeButton"
        >
          <Icon>close</Icon>
        </IconButton>
        <DialogContent dividers>
          <Formsy
            ref={formRef}
          >
            <Grid container spacing={1}>
              <Grid item xs={12} sm={12} md={8} lg={6} xl={12} className="pb-4" style={{ minHeight: '300px' }}>
                <div className='card' style={{ padding: '0px' }}>
                  {['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(Type.toLowerCase()) &&
                    <img
                      src={`data:image/png;base64, ${Data}`}
                      style={controlStyle}></img>
                  }
                  {['svg'].includes(Type.toLowerCase()) &&
                    <img
                      src={`data:image/svg+xml;base64, ${Data}`}
                      style={controlStyle}></img>
                  }
                  {['pdf'].includes(Type.toLowerCase()) &&
                    <iframe src={`data:image/png;base64, ${Data}`} style={controlStyle} title="iframe" type="application/pdf"></iframe>

                  }
                  {['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(Type.toLowerCase()) &&
                    <video src={`data:video/mp4;base64, ${Data}`} controls style={controlStyle}></video>
                  }
                  {['mp3', 'wav', 'ogg'].includes(Type.toLowerCase()) &&
                    <audio src={`data:audio/mpeg;base64, ${Data}`} controls style={controlStyleAudio}></audio>
                  }
                </div>

              </Grid>
            </Grid>
          </Formsy>
        </DialogContent>
      </Dialog>
    </div>
  );
});
export default ViewAttachmentsDlg;

