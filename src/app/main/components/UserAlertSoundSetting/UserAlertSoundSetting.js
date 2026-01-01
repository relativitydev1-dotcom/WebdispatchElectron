import Button from '@mui/material/Button';
import React, { useState, useRef, useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { makeStyles, styled } from "@mui/styles";
import { submitUserAudioFileMyCallUpdate, submitUserAudioFilePriorityCallUpdate } from "../../store/UserSlice";
import { Controller, useForm } from "react-hook-form";
import { Toolbar, Grid, CircularProgress, Tooltip } from "@mui/material";
import { green } from "@mui/material/colors";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from 'react-i18next';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';


const schema = yup.object().shape({
    email: yup
        .string()
        .required("Please enter email.")
        .email("Enter valid email id"),
    phone: yup.string().required("Please enter phone number."),
});

const defaultValues = {
    email: "",
    phone: "",
};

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

function AlertSetting(props) {
    const { t } = useTranslation('languageConfig');
    const classes = useStyles();
    const rpsformRef = useRef(null);
    const fileMyCallUpload = useRef(null);
    const filePriorityCallUpload = useRef(null);

    const [myCallMsg, setMyCallMsg] = React.useState(false);
    const [priorityCallMsg, setPriorityCallMsg] = React.useState(false);

    const [myCallUrl, setMyCallUrl] = React.useState(null);
    const [priorityUrl, setPriorityCallUrl] = React.useState(null);

    const [myCallUpdate, setMyCallUpdate] = React.useState(false);
    const [priorityCallUpdate, setPriorityCallUpdate] = React.useState(false);

    const [myCallFileName, setMyCallFileName] = React.useState('');
    const [priorityCallFileName, setPriorityCallFileName] = React.useState('');

    const user = useSelector(({ auth }) => auth.user);
    const dispatch = useDispatch();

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
        defaultValues,
        resolver: yupResolver(schema),
    });
    const { isValid, dirtyFields, errors } = formState;

    const checkMyCallFileSize = (e) => {
        if (e.target.files[0] === undefined || e.target.files[0].size > 1048576) {
            setMyCallUpdate(false);
            if (e.target.files[0] === undefined && user.data.myCallUrl) {
                setMyCallFileName(user.data.myCallUrl.split("/").pop());
                setMyCallUrl(user.data.myCallUrl);
                setMyCallMsg(false);
            } else {
                setMyCallMsg(true);
                setMyCallUrl(null);
            }
        } else {
            setMyCallMsg(false);
            setMyCallFileName(e.target.files[0].name);
            setMyCallUrl(URL.createObjectURL(e.target.files[0]));
            setMyCallUpdate(true);
        }
    };

    const handleAlertSoundButtonClick = () => {
        if (myCallMsg || priorityCallMsg) {
            return;
        } else {
            if (fileMyCallUpload.current.files[0]) {
                const data = {
                    _id: user.data.id,
                    file: fileMyCallUpload.current.files[0],
                    myCallUrl: "",
                    priorityUrl: "",
                };
                dispatch(submitUserAudioFileMyCallUpdate(data));
            }
            if (filePriorityCallUpload.current.files[0]) {
                const data = {
                    _id: user.data.id,
                    file: filePriorityCallUpload.current.files[0],
                    myCallUrl: "",
                    priorityUrl: "",
                };
                dispatch(submitUserAudioFilePriorityCallUpdate(data));
            }
        }
    };

    const checkPriorityCallFileSize = (e) => {
        if (e.target.files[0] === undefined || e.target.files[0].size > 1048576) {
            setPriorityCallUpdate(false);
            if (e.target.files[0] === undefined && user.data.priorityUrl) {
                setPriorityCallFileName(user.data.priorityUrl.split("/").pop());
                setPriorityCallUrl(user.data.priorityUrl);
                setPriorityCallMsg(false);
            } else {
                setPriorityCallMsg(true);
                setPriorityCallUrl(null);
            }
        } else {
            setPriorityCallMsg(false);
            setPriorityCallFileName(e.target.files[0].name);
            setPriorityCallUrl(URL.createObjectURL(e.target.files[0]));
            setPriorityCallUpdate(true);
        }
    };

    useEffect(() => {
        if (user.data.myCallUrl) {
            const fileName = user.data.myCallUrl.split("/").pop();
            setMyCallFileName(fileName);
            setMyCallUrl(user.data.myCallUrl);
            setMyCallUpdate(false);
        }
        if (user.data.priorityUrl) {
            const fileName = user.data.priorityUrl.split("/").pop();
            setPriorityCallFileName(fileName);
            setPriorityCallUrl(user.data.priorityUrl);
            setPriorityCallUpdate(false);
        }
        // eslint-disable-next-line
    }, [user]);

    return <>
        <form
            ref={rpsformRef}
            className="flex flex-col justify-center w-full"
            autoComplete="off"
        >
            <span>
                {t("myCall")}{" "}
                {myCallMsg && (
                    <span style={{ color: "red" }}>
                        {t("pleaseSelectAudioFileLessThan1MBMsg")}
                    </span>
                )}
                {myCallUpdate && (
                    <span style={{ color: "red" }}>
                        {t("pleaseClickOnSaveButtonToSaveChangesMsg")}
                    </span>
                )}
            </span>
            <Grid container>
                <Grid item xs={12} md={6}>
                    <div style={{ display: 'flex', padding: "10px", border: "1px solid lightgray", borderRadius: "4px" }}>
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
                                    id="docpicker"
                                    type="file"
                                    ref={fileMyCallUpload}
                                    onChange={checkMyCallFileSize}
                                    accept='audio/*'
                                />
                            </Button>
                        </div>
                        <div style={{ alignSelf: 'center', marginLeft: '10px', width: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            <Tooltip title={myCallFileName || ""}>
                                <span style={{ fontStyle: 'italic', fontSize: '14px' }}>{myCallFileName ? myCallFileName : "No File Uploaded"}</span>
                            </Tooltip>
                        </div>
                    </div>
                </Grid>
                <Grid item xs={12} md={6}>
                    <audio
                        src={myCallUrl}
                        controls
                        style={{
                            padding: "13px",
                            border: "1px solid lightgray",
                            borderRadius: "4px",
                            // backgroundColor: "antiquewhite",
                            width: "100%",
                        }}
                    ></audio>
                </Grid>
            </Grid>

            <span>
                {t("priorityCall")}{" "}
                {priorityCallMsg && (
                    <span style={{ color: "red" }}>
                        {t("pleaseSelectAudioFileLessThan1MBMsg")}
                    </span>
                )}
                {priorityCallUpdate && (
                    <span style={{ color: "red" }}>
                        {t("pleaseClickOnSaveButtonToSaveChangesMsg")}
                    </span>
                )}
            </span>
            <Grid container>
                <Grid item xs={12} md={6}>
                    <div style={{ display: 'flex', padding: "10px", border: "1px solid lightgray", borderRadius: "4px" }}>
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
                                    id="docpicker"
                                    type="file"
                                    ref={filePriorityCallUpload}
                                    onChange={checkPriorityCallFileSize}
                                    accept='audio/*'
                                />
                            </Button>
                        </div>
                        <div style={{ alignSelf: 'center', marginLeft: '10px', width: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            <Tooltip title={priorityCallFileName ?? ""}>
                                <span style={{ fontStyle: 'italic', fontSize: '14px' }}>{priorityCallFileName ? priorityCallFileName : "No File Uploaded"}</span>
                            </Tooltip>
                        </div>
                    </div>
                </Grid>
                <Grid item xs={12} md={6}>
                    <audio
                        src={priorityUrl}
                        controls
                        style={{
                            padding: "13px",
                            border: "1px solid lightgray",
                            borderRadius: "4px",
                            // backgroundColor: "antiquewhite",
                            width: "100%",
                        }}
                    ></audio>
                </Grid>
            </Grid>
        </form>
        <div className={classes.wrapper}>
            <Button
                type="buttom"
                variant="contained"
                color="primary"
                className="normal-case m-16"
                aria-label="Verify"
                // eslint-disable-next-line
                onClick={handleAlertSoundButtonClick}
                value="legacy"
            >
                {t("save")}
            </Button>
        </div>
    </>
}


export default AlertSetting;