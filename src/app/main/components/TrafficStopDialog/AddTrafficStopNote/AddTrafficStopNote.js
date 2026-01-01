import "./AddTrafficStopNote.css";
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { saveNote, improveNoteDictation, setImprovedNoteResponse } from '../../../store/dispatchCallSlice';
import Button from '@mui/material/Button';
import CardActions from '@mui/material/CardActions';
import Box from '@mui/material/Box';
import { Backdrop, TextField } from "@mui/material";
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import FuseSvgIcon from "@fuse/core/FuseSvgIcon";
import IconButton from '@mui/material/IconButton';
import Loader from "src/app/main/SharedComponents/Loader/Loader";

function AddTrafficStopNote(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const [note, setNote] = React.useState("");
    const [listen, setListen] = React.useState(false);
    const textFieldRef = useRef(null);

    const {
        transcript, listening, resetTranscript, browserSupportsSpeechRecognition, isMicrophoneAvailable,
        interimTranscript, finalTranscript
    } = useSpeechRecognition();


    const handleSpeechEnd = () => {
        setNote(finalTranscript);
    };

    const startListening = () => {
        SpeechRecognition.startListening({ continuous: true });
        setListen(true);
    };

    const stopListening = () => {
        SpeechRecognition.stopListening();
        handleSpeechEnd();
        setListen(false);
    };

    const improvedText = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.improvedNoteResponse);
    const loader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.loader);

    useEffect(() => {
        if (improvedText !== null && improvedText !== undefined && improvedText !== "") {
            if (textFieldRef.current) {
                textFieldRef.current.value = improvedText
                setNote(improvedText);
            }
        }
    }, [improvedText]);

    const handleImproveNoteDictationClick = () => {
        dispatch(improveNoteDictation(note));
    }

    const addNote = () => {
        const currentdate = new Date();

        // Format hours, minutes, and AM/PM
        let hours = currentdate.getHours();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12; // Adjust hours to 12-hour format
        const minutes = String(currentdate.getMinutes()).padStart(2, '0'); // Add leading zero to minutes

        // Create time and date string
        const strTime = `${hours}:${minutes} ${ampm}`;
        const datetime = `${currentdate.getFullYear()}-${currentdate.getMonth() + 1}-${currentdate.getDate()} ${strTime}`;

        if (note !== "") {
            var data = {
                callID: props.value.callID,
                dispatchNote: note,
                maskNote: false,
                noteDate: datetime
            }
            dispatch(saveNote(data))
        }
        CancelClick();
    };

    useEffect(() => {
        // const recognition = SpeechRecognition.getRecognition();
        // recognition.onend = handleSpeechEnd();
        setNote(transcript);
    }, [transcript]);



    useEffect(() => {
        if (textFieldRef.current && props.expand === true) {
            textFieldRef.current.focus();
        }
    }, [props.expand]);

    const CancelClick = () => {
        SpeechRecognition.stopListening();
        SpeechRecognition.abortListening();
        resetTranscript();
        setListen(false);
        props.cancelCall();
        setNote("");
        dispatch(setImprovedNoteResponse(null));
    };

    const handleChange = (value) => {
        setNote(value.currentTarget.value)
    };

    if (!browserSupportsSpeechRecognition) {
        return (
            <>
                <Loader loading={loader} />
                <Box sx={{ padding: "5px" }}>
                    <span>Browser doesn't support speech recognition.</span>
                    <Box sx={{ marginTop: "10px" }}>
                        <TextField
                            id="outlined-multiline-static"
                            label={t("narrative")}
                            className='w-full'
                            multiline
                            rows={5}
                            value={note}
                            onChange={handleChange}
                            inputRef={textFieldRef}
                        />
                    </Box>
                </Box>
                <Box sx={{ padding: "5px", display: "flex", justifyContent: "flex-end" }}>
                    <Button
                        id="improveNoteDictation"
                        variant="contained"
                        color="primary" className="mr-8"
                        style={{ marginLeft: "auto" }}
                        onClick={handleImproveNoteDictationClick}
                    >
                        {t("punctuateText")}
                    </Button>
                    <Button
                        id="saveNotes"
                        variant="contained"
                        color="primary" className="mr-8"
                        onClick={e => {
                            addNote();
                        }}
                    >{t('save')}</Button>
                    <Button variant="contained"
                        color="primary" className="mr-8"
                        onClick={CancelClick}
                    >{t('cancel')}</Button>
                </Box>
            </>
        );
    }

    if (!isMicrophoneAvailable) {
        return <span>MicroPhone Permission Denied !</span>;
    }

    useEffect(() => {
        const recognition = SpeechRecognition.getRecognition();
        recognition.onend = handleSpeechEnd();
    }, [finalTranscript]);



    return (
        <div className="App">
            <Loader loading={loader} />
            <Box
                noValidate
                autoComplete="off"
            >
                <div>
                    <div className="SpeechRecognition">
                        <IconButton className="pr-5" onClick={listen ? stopListening : startListening}>
                            <FuseSvgIcon className="text-48" size={24} color="action">
                                {listen ? "material-outline:record_voice_over" : "material-outline:voice_over_off"}
                            </FuseSvgIcon>
                        </IconButton>
                        <IconButton className="pr-5"><FuseSvgIcon onClick={resetTranscript} className="text-48" size={24} color="action">material-solid:clear</FuseSvgIcon></IconButton>
                    </div>

                    {/* <p style={{ paddingBottom: '10px', paddingLeft: "10px" }}>{transcript}</p> */}

                    <TextField
                        id="outlined-multiline-static"
                        label={t("narrative")}
                        className='w-full'
                        multiline
                        rows={5}
                        value={note}
                        onChange={handleChange}
                        inputRef={textFieldRef}
                    />
                </div>
            </Box>
            <CardActions >
                <Button
                    id="improveNoteDictation"
                    variant="contained"
                    color="primary" className="mr-8"
                    style={{ marginLeft: "auto" }}
                    onClick={handleImproveNoteDictationClick}
                >
                    {t("punctuateText")}
                </Button>
                <Button
                    id="saveNotes"
                    variant="contained"
                    color="primary" className="mr-8 dialogButtonCls"
                    onClick={e => {
                        addNote();
                    }}
                >{t('save')}</Button>

                <Button variant="contained"
                    color="primary" className="mr-8 dialogButtonCls"
                    onClick={CancelClick}
                >{t('cancel')}</Button>
            </CardActions>
        </div>
    )
}

export default AddTrafficStopNote;