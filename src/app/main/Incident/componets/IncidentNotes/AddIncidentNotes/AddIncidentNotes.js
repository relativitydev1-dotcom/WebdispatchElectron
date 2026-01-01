import React, {
  forwardRef,
  useRef,
  useImperativeHandle,
  useEffect,
  useCallback,
  useMemo
} from "react";
import "./AddIncidentNotes.css";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import CardActions from "@mui/material/CardActions";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { showMessage } from 'app/store/fuse/messageSlice';
import { saveNote, UpdateNote, } from "../../../../store/incidentNotesSlice";
import { checkHistory, getHighlightStyle, isEmptyOrNull } from "src/app/main/utils/utils";
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import FuseSvgIcon from "@fuse/core/FuseSvgIcon";
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";

let category = ""
let noteDateTime = ""
let keycode = 0

const AddIncidentNotes = forwardRef((props, ref) => {
  const { t } = useTranslation("languageConfig");
  const dispatch = useDispatch();
  const selectedIncidentCall = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.incident.selectedIncidentCall
  );

  const user = useSelector(({ auth }) => auth.user);

  const [note, setNotes] = React.useState({});
  const [open, setOpen] = React.useState(false);

  const [editData, setEditData] = React.useState("");
  const [buttonType, setbuttonType] = React.useState("Save");
  const [uniqueID, setUniqueID] = React.useState(null);
  const [dialogtitle, setdialogtitle] = React.useState("");

  const [noteIdValue, setNoteIdValue] = React.useState(null);
  const navbarTheme = useSelector(selectNavbarTheme);
  const Color = navbarTheme.palette.mode === 'light' ? 'black' : 'white';
  document.documentElement.style.setProperty('--dynamic-text-color', Color);
  const formRef = useRef(null);
  const [isSaveButtonFocused, setIsSaveButtonFocused] = React.useState(false);
  const [isCloseButtonFocused, setIsCloseButtonFocused] = React.useState(false);
  const backgroundColor = navbarTheme?.palette?.secondary?.main;
  const color = navbarTheme.palette.mode === 'light' ? 'black' : 'white';
  const highlightStyle = useMemo(() => getHighlightStyle(backgroundColor, color), [backgroundColor, color]);

  useImperativeHandle(ref, () => ({
    handleClickOpen(dialogtitle, data, type) {
      setEditData(data);
      setbuttonType(type === undefined ? "Save" : type);
      setdialogtitle(dialogtitle);
      handleClickOpen1();
    },
  }));

  useEffect(() => {
    if (editData !== null && editData !== undefined) {
      setControlValue(editData);
    }
  }, [editData]);

  const setControlValue = (data) => {
    setUniqueID(data.noteId)
    setNotes(data.incidentNote)
    category = data.category
    noteDateTime = new Date(data.noteDateTime)
  }

  function ShowErroMessage(message) {
    dispatch(showMessage({
      message: message,
      autoHideDuration: 2000,
      anchorOrigin: { vertical: 'top', horizontal: 'center' }, variant: 'warning'
    }));
  }

  // function for cleaning leading and trailing spaces
  const cleanHtml = (html) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
  
    const trimTextNodes = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.nodeValue = node.nodeValue?.trim();
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        node.childNodes.forEach(trimTextNodes);
      }
    };
  
    trimTextNodes(doc.body);
    return doc.body.innerHTML;
  };

  const addNote = () => {
    let uniqueId = buttonType === "Save" ? Date.now().toString(36) + Math.random().toString(36).substring(2) : uniqueID;
    const cleanedNote = cleanHtml(note);
    var data = {
      noteId: uniqueId,
      incidentId: selectedIncidentCall._id,
      incidentNote: cleanedNote,
      code: props.code,
      author: user.data.fullName,
      noteDateTime: buttonType === "Save" ? "" : noteDateTime,
      category: buttonType === "Save" ? selectedIncidentCall.incidentNotes != undefined && selectedIncidentCall.incidentNotes.length > 0 ? "Investigative" : "Initial" : category,
    };

    //For adding incident audit 
    let incidentHistory = {}
    incidentHistory = {
      incidentId: selectedIncidentCall._id,
      changeFrom: "Narrative Add",
      changedBy: user.data.fullName,
      email: user.data.email,
      userId: user.data.id,
      incidentFieldChanged: ["Note"],
      incidentOldValue: [],
      incidentCurrentValue: [note],
      code: props.code,
      action: "add"
    };

    if (buttonType != "Save") {
      if (editData != null || editData != undefined) {
        incidentHistory = {
          incidentId: selectedIncidentCall._id,
          changeFrom: "Narrative Edit",
          changedBy: user.data.fullName,
          email: user.data.email,
          userId: user.data.id,
          incidentFieldChanged: ["Note"],
          incidentOldValue: [editData.incidentNote],
          incidentCurrentValue: [note],
          code: props.code,
          action: "edit"
        };
      }
    }

    if (!isEmptyOrNull(data.incidentNote)) {
      if (buttonType === "Save") {
        dispatch(saveNote(data, user));
      } else {
        dispatch(UpdateNote(data, user));
      }
      dispatch(IncidentAuditHistory(incidentHistory));
      handleClose();
    } else {
      ShowErroMessage(t('Pleasefillthenote'));
    }

  };

  const handleClickOpen1 = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setNotes({});
    setUniqueID(null)
    setEditData(null)
    category = ""
    noteDateTime = ""
  };

  const cntrlEnterSave = () => {
    let x = document.getElementById('saveNotes')
    x.click()
    keycode = 0

  };

  const KeyEnterPress = (event, editor) => {
    const handleKeyDown = (event) => {
      if (!event.ctrlKey && (event.key === 'Enter' || event.code === 'NumpadEnter')) {
        let x = document.getElementById('saveNotes')
        x.click()
      }
    };

    window.addEventListener('keydown', handleKeyDown);


    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  };


  return (
    <Dialog
      fullWidth={true}
      maxWidth="md"
      open={open}
      onClose={handleClose}
      aria-labelledby="responsive-dialog-title"
    >
      <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
        <div>
          {dialogtitle} {"Incident"} {t("narrative")}
        </div>
        <div>
          <IconButton onClick={handleClose} aria-label="show more">
            <Icon>close</Icon>
          </IconButton>
        </div>
      </DialogTitle>
      <DialogContent dividers>
        <div id="editor" className="App">
          <CKEditor
            editor={ClassicEditor}
            data={note}
            // onReady={(editor) => {
            //   editor.editing.view.focus();
            //   editor.ui.getEditableElement("main").editor = editor;
            // }}
            onReady={(editor) => {
              editor.editing.view.focus();

              const editable = editor.editing.view.document.getRoot();
              editor.editing.view.change((writer) => {
                const isDark = navbarTheme.palette.mode === 'dark';
                writer.setStyle('background-color', isDark ? '#121212' : '#ffffff', editable);
                writer.setStyle('color', isDark ? '#ffffff' : '#000000', editable);
              });

              // Inject styles directly into the CKEditor document for elements like <p>, <h1>, etc.
              const styleElement = document.createElement('style');
              styleElement.innerHTML = `
                .ck-editor__editable {
                  color: ${navbarTheme.palette.mode === 'dark' ? '#fff' : '#000'} !important;
                }
            
                .ck-editor__editable p,
                .ck-editor__editable h1,
                .ck-editor__editable h2,
                .ck-editor__editable h3 {
                  color: ${navbarTheme.palette.mode === 'dark' ? '#fff' : '#000'} !important;
                }
            
                .ck-placeholder {
                  color: ${navbarTheme.palette.mode === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)'} !important;
                }
              `;

              const editableElement = editor.ui.view.editable.element;
              editableElement.appendChild(styleElement);

              // Keyboard shortcut handlers
              editor.editing.view.document.on('keydown', (evt, data) => {
                if (data.keyCode === 17) keycode = data.keyCode;
                if (keycode === 17 && data.keyCode === 13) cntrlEnterSave();
              });

              editor.editing.view.document.on('keyup', (evt, data) => {
                if (keycode === 17 && data.keyCode === 13) keycode = 0;
              });
            }}
            onChange={(event, editor) => {
              const html = editor.getData();
              setNotes(html);
            }}
          />
          <CardActions>
            <Button
              id="saveNotes"
              variant="contained"
              color="primary"
              className="mr-8"
              style={isSaveButtonFocused ? highlightStyle : {}}
              onFocus={() => setIsSaveButtonFocused(true)}
              onBlur={() => setIsSaveButtonFocused(false)}
              onClick={(e) => {
                // e.preventDefault();
                addNote();
              }}
            >
              {t(buttonType.toLowerCase())}
            </Button>
            <Button
              variant="contained"
              color="primary"
              className="mr-8"
              style={isCloseButtonFocused ? highlightStyle : {}}
              onFocus={() => setIsCloseButtonFocused(true)}
              onBlur={() => setIsCloseButtonFocused(false)}
              onClick={handleClose}
            >
              {t("cancel")}
            </Button>
          </CardActions>
        </div>
      </DialogContent>
    </Dialog>
  );
});

export default AddIncidentNotes;
