
import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import { Checkbox, FormGroup, Tooltip } from '@mui/material';
import { updateUserChatAudibleTone, submitUserChatAudibleTone } from '../../store/UserSlice';
import { Grid } from '@mui/material';
import { makeStyles, styled } from "@mui/styles";
import { green } from "@mui/material/colors";
import Button from '@mui/material/Button';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

const useStyles = makeStyles((theme) => ({
    layoutHeader: {
        height: 120,
        minHeight: 100,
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

const VisuallyHiddenInput = styled('input')({
    clip: 'rect(0 0 0 0)',
    clipPath: 'inset(50%)',
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    left: 0,
    whiteSpace: 'nowrap',
    width: 1,
});


function ChatAudibleTone(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const classes = useStyles();
    const [chatAudibleTone, setIschatAudibleTone] = useState(false);
    const [success, setSuccess] = React.useState(false);
    const user = useSelector(({ auth }) => auth.user);
    const [chatAudibleToneMsg, setChatAudibleToneMsg] = React.useState(false);
    const fileChatAudibleToneUpload = useRef(null);

    const [chatAudibleToneUrl, setChatAudibleToneUrl] = React.useState(null);
    const [chatAudibleToneName, setChatAudibleToneName] = React.useState(null);
    const handleChangechatAudibleTone = (event) => {
        const userId = localStorage.getItem("userId");
        dispatch(updateUserChatAudibleTone({ chatAudibleTone: event.currentTarget.checked, id: userId }))
    };


    const checkChatAudibleToneFileSize = (e) => {
        if (e.target.files[0] === undefined || e.target.files[0].size > 1048576) {

            if (e.target.files[0] === undefined && user.data.chatAudibleToneUrl) {
                setChatAudibleToneUrl(user.data.chatAudibleToneUrl);
                setChatAudibleToneName(user.data.chatAudibleToneUrl.split("/").pop());
                setChatAudibleToneMsg(false);
            } else {
                setChatAudibleToneMsg(true);
                setChatAudibleToneUrl(null);
            }
        } else {
            setChatAudibleToneMsg(false);
            setChatAudibleToneUrl(URL.createObjectURL(e.target.files[0]));
            setChatAudibleToneName(e.target.files[0].name);
        }
    };



    const handleAudibleChatButtonClick = (e) => {
        e.preventDefault();
        if (chatAudibleToneMsg) {
            return;
        } else {
            if (fileChatAudibleToneUpload.current.files[0]) {
                const data = {
                    _id: user.data.id,
                    file: fileChatAudibleToneUpload.current.files[0],
                    chatAudibleToneUrl: "",
                };
                dispatch(submitUserChatAudibleTone(data));
            }

        }
    };

    useEffect(() => {
        if (user.data.chatAudibleToneUrl) {
            setChatAudibleToneUrl(user.data.chatAudibleToneUrl);
            setChatAudibleToneName(user.data.chatAudibleToneUrl.split("/").pop());
        }
    }, [user]);


    return <>
        <form key={1} className="flex flex-col justify-center w-full">

            <div style={{ paddingLeft: '10px' }}>
                <FormControl component="fieldset">
                    <FormGroup className='col-span-1'>
                        <FormControlLabel
                            control={<Checkbox checked={chatAudibleTone}
                                onChange={handleChangechatAudibleTone} name="chatAudibleTone" />}
                            label={t('chatAudibleTone')}
                        />
                        <span>

                            {chatAudibleToneMsg && (
                                <span style={{ color: "red" }}>
                                    {t("audioFileSizeLbl")}
                                </span>
                            )}

                        </span>
                        <Grid container>
                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6} sx={{width: "330px"}}>
                                <div style={{ display: 'flex', padding: "10px", border: "1px solid lightgray", borderRadius: "4px"}}>
                                    <div>
                                        <Button
                                            component='label'
                                            variant='contained'
                                            startIcon={<CloudUploadIcon />}
                                            color='primary'
                                            size='small'
                                        >
                                            {t("upload")}
                                            <VisuallyHiddenInput
                                                id="profilePic"
                                                type="file"
                                                ref={fileChatAudibleToneUpload}
                                                onChange={checkChatAudibleToneFileSize}
                                                accept='audio/*'
                                            />
                                        </Button>
                                    </div>
                                    <div style={{ alignSelf: 'center', marginLeft: '10px', width: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        <Tooltip title={chatAudibleToneName ?? ""}>
                                            <span style={{ fontStyle: 'italic', fontSize: '14px' }}>{chatAudibleToneName ? chatAudibleToneName : "No File Uploaded"}</span>
                                        </Tooltip>
                                    </div>
                                </div>
                            </Grid>
                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6} sx={{width: "330px"}}>
                                <audio
                                    src={chatAudibleToneUrl}
                                    controls
                                    style={{
                                        padding: "13px",
                                        border: "1px solid lightgray",
                                        borderRadius: "4px",
                                        width: "100%",
                                    }}
                                ></audio>
                            </Grid>
                        </Grid>


                        <div className={classes.wrapper}>
                            <Button
                                type="buttom"
                                variant="contained"
                                color="primary"
                                className="normal-case m-16"
                                aria-label="Verify"
                                onClick={handleAudibleChatButtonClick}
                                value="legacy"
                            >
                                {t("save")}
                            </Button>
                        </div>
                    </FormGroup>
                </FormControl>
            </div>
        </form>
    </>
}


export default ChatAudibleTone;