import "./AddNote.css";
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { saveNote, improveNoteDictation, setImprovedNoteResponse } from '../../store/dispatchCallSlice';
import Button from '@mui/material/Button';
import CardActions from '@mui/material/CardActions';
import Box from '@mui/material/Box';
import { Backdrop, TextField } from "@mui/material";
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import FuseSvgIcon from "@fuse/core/FuseSvgIcon";
import IconButton from '@mui/material/IconButton';

function AddNewNote(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const textFieldRef = useRef(null);

    const {
        transcript, listening, resetTranscript, browserSupportsSpeechRecognition
    } = useSpeechRecognition();

    const [note, setNote] = React.useState("");

    const handleChange = (value) => {
        setNote(value.currentTarget.value)
    };

    const improvedText = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.improvedNoteResponse);

    useEffect(() => {
        if (improvedText !== null && improvedText !== undefined && improvedText !== "") {
            if (textFieldRef.current) {
                textFieldRef.current.value = improvedText
                setNote(improvedText);
            }
        }
    }, [improvedText]);

    const addNote = () => {
        var currentdate = new Date();
        var hours = currentdate.getHours();
        var minutes = currentdate.getMinutes();
        var ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        minutes = minutes < 10 ? '0' + minutes : minutes;
        var strTime = hours + ':' + minutes + ' ' + ampm;
        var datetime = currentdate.getFullYear() + "-" +
            currentdate.getMonth() + 1 + "-"
            + (currentdate.getDate()) + " "
            + strTime;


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
        props.setNoteSuccess(true);
    };

    const CancelClick = () => {
        SpeechRecognition.stopListening();
        SpeechRecognition.abortListening();
        resetTranscript();
        setNote("");
        props.childCancelNote(false);
        dispatch(setImprovedNoteResponse(null));
    };

    const handleImproveNoteDictationClick = () => {
        dispatch(improveNoteDictation(note));
    }



    if (!browserSupportsSpeechRecognition) {
        return (
            <>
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

    const handleSpeechEnd = () => {
        setNote(transcript);
    };

    useEffect(() => {
        const recognition = SpeechRecognition.getRecognition();
        recognition.onend = handleSpeechEnd;
    }, [transcript]);


    useEffect(() => {
        if (textFieldRef.current) {
            textFieldRef.current.focus();
        }
    }, []);

    return (
        <div className="App">
            <Box
                //component="form"
                noValidate
                autoComplete="off"
            >
                <div>
                    <div className="SpeechRecognition">
                        {listening ?
                            <IconButton className="pr-5">
                                <FuseSvgIcon onClick={SpeechRecognition.stopListening} className="text-48" size={24}
                                    color="action">material-outline:record_voice_over
                                </FuseSvgIcon>
                            </IconButton>
                            :
                            <IconButton className="pr-5">
                                <FuseSvgIcon onClick={SpeechRecognition.startListening} className="text-48"
                                    size={24} color="action">material-outline:voice_over_off
                                </FuseSvgIcon>
                            </IconButton>
                        }
                        <IconButton className="pr-5"><FuseSvgIcon onClick={resetTranscript} className="text-48" size={24} color="action">material-solid:clear</FuseSvgIcon></IconButton>
                    </div>

                    <p style={{ paddingBottom: '10px', paddingLeft: "10px" }}>{transcript}</p>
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
                    color="primary" className="mr-8"
                    onClick={e => {
                        addNote();
                    }}
                >{t('save')}</Button>
                <Button variant="contained"
                    color="primary" className="mr-8"
                    onClick={CancelClick}
                >{t('cancel')}</Button>
            </CardActions>
        </div>
    )
}

export default AddNewNote;