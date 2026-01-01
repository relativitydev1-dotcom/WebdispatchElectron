import "./AddNote.css";
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { saveNote, getDispatchCalls } from '../../store/dispatchCallSlice';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import Button from '@mui/material/Button';
import CardActions from '@mui/material/CardActions';

let keycode = 0

function AddNote(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();

    const [note, setNote] = React.useState("");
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
            let trimmedString = note.trim(); // Remove leading and trailing whitespace
            if (trimmedString.endsWith("<p>&nbsp;</p>")) {
                trimmedString = trimmedString.slice(0, trimmedString.length - "<p>&nbsp;</p>".length);
            }
            var data = {
                callID: props.value.callID,
                dispatchNote: trimmedString,
                maskNote: false,
                noteDate: datetime
            }
            dispatch(saveNote(data))
        }
        setNote("")
        CancelClick()
        props.setNoteSuccess(true)
    };

    const CancelClick = () => {
        props.childCancelNote(false)
    };


    const cntrlEnterSave = () => {
        let x = document.getElementById('saveNotes')
        x.click()

    };

    return (
        <div id="editor" className="App">
            <CKEditor
                editor={ClassicEditor}
                data=""
                onChange={(event, editor) => {
                    const data = editor.getData();
                    setNote(data)
                }}
                onReady={(editor) => {
                    editor.editing.view.focus();
                    editor.ui.getEditableElement("main").editor = editor;
                    editor.editing.view.document.on('keydown', (evt, data) => {
                        if (data.keyCode == 17) {
                            keycode = data.keyCode
                        }
                        if (keycode == 17 && data.keyCode == 13) {
                            cntrlEnterSave()
                            // data.preventDefault();
                            // evt.stop();

                        }
                    });
                    editor.editing.view.document.on('keyup', (evt, data) => {
                        if (keycode == 17 && data.keyCode == 13) {
                            keycode = 0
                        }

                    });

                }}


            />
            <CardActions >
                <Button
                    id="saveNotes"
                    variant="contained"
                    color="primary" className="mr-8"
                    style={{ marginLeft: "auto" }}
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

export default AddNote;