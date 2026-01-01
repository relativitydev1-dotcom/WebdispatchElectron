import React, {
    forwardRef,
    useRef,
    useImperativeHandle,
    useEffect,
    useState,
    useMemo
} from "react";
import "./AddIncidentSecurity.css";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import CardActions from "@mui/material/CardActions";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { saveSecurity } from "../../../../store/incidentSecuritySlice";
import ListItemText from '@mui/material/ListItemText';
import Checkbox from '@mui/material/Checkbox';
import { newUserAudit } from "src/app/main/store/userAuditSlice";
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import Typography from '@mui/material/Typography';
import { Controller, useForm } from 'react-hook-form';
import { Autocomplete, TextField } from "@mui/material";
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import { getHighlightStyle } from "src/app/main/utils/utils";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
    PaperProps: {
        style: {
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
            width: 250,
        },
    },
};

const AddIncidentSecurity = forwardRef((props, ref) => {
    const { t } = useTranslation("languageConfig");
    const dispatch = useDispatch();
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);

    const [open, setOpen] = React.useState(false);
    const [dialogtitle, setdialogtitle] = React.useState("");
    const [users, setUsers] = useState([]);
    const [dropdownOpen, setDropdownOpen] = React.useState(false);

    const loggedInUser = useSelector(({ auth }) => auth.user);

    const filteredUsersByAgency = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.agencyUsers.filteredUsersByAgency);

    const { control, watch, reset, handleSubmit, formState, getValues } = useForm({
        mode: 'onChange',
    });

    useEffect(() => {
        dispatch(
            newUserAudit({
                activity: "Access Security",
                user: loggedInUser,
                appName: "Incident",
            })
        );
    }, []);


    const inputRef = useRef(null);
    const [isSaveButtonFocused, setIsSaveButtonFocused] = React.useState(false);
    const [isCloseButtonFocused, setIsCloseButtonFocused] = React.useState(false);
    const navbarTheme = useSelector(selectNavbarTheme);
    const backgroundColor = navbarTheme?.palette?.secondary?.main;
    const color = navbarTheme.palette.mode === 'light' ? 'black' : 'white';
    const highlightStyle = useMemo(() => getHighlightStyle(backgroundColor, color), [backgroundColor, color]);

    useImperativeHandle(ref, () => ({
        handleClickOpen(dialogtitle) {
            setdialogtitle(dialogtitle);
            //const owner = selectedIncidentCall?.incidentSecurity.find((x) => x.type === "owner");
            //const filteredUsers = filteredUsersByAgency.filter((x) => x.email !== owner?.email);
            //const formattedUsers = (filteredUsers.length ? filteredUsers : filteredUsersByAgency).map((x) => ({
            const formattedUsers = filteredUsersByAgency.map((x) => ({
                value: x._id,
                label: `${x.fname} ${x.lname}`,
                email: x.email,
                defaultAgency: x.defaultAgency,
                type: "other",
            }));
            setUsers(formattedUsers);
            setOpen(true);
        },
    }));

    const onSubmit = (model) => {
        const data = {
            incidentId: selectedIncidentCall._id,
            users: model.users,
            code: props.code
        };
        const incidentHistory = {
            incidentId: selectedIncidentCall._id,
            changeFrom: "Security Add",
            changedBy: loggedInUser.data.fullName,
            email: loggedInUser.data.email,
            userId: loggedInUser.data.id,
            incidentFieldChanged: Object.keys(model.users),
            incidentOldValue: [],
            incidentCurrentValue: Object.values(model.users),
            code: props.code,
            action: "add"
        };
        dispatch(saveSecurity(data, loggedInUser.data.id));
        dispatch(IncidentAuditHistory(incidentHistory));
        handleClose();
    };

    const handleClose = () => {
        setOpen(false);
        reset();
    };

    const handleDropdownClose = () => {
        setDropdownOpen(false);
    };

    const handleDropdownOpen = () => {
        setDropdownOpen(true);
    };

    useEffect(() => {
        if (open) {
            setTimeout(() => {
                if (inputRef.current) {
                    inputRef.current.focus(); // Focus the input field
                    setDropdownOpen(true); // Open the dropdown list
                }
            }, 100);
        } else {
            setDropdownOpen(false); // Close the dropdown when the dialog is closed
        }
    }, [open]);

    return (
        <Dialog
            fullWidth={true}
            maxWidth="md"
            open={open}
            aria-labelledby="responsive-dialog-title"
        >
            <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
                <div>
                    {dialogtitle} {"Incident"} {t("security")}
                </div>
                <div>
                    <IconButton onClick={handleClose} aria-label="show more">
                        <Icon>close</Icon>
                    </IconButton>
                </div>
            </DialogTitle>
            <DialogContent dividers>
                <div id="editor" className="App">
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <CardActions
                        >
                            <Button
                                id="saveNotes"
                                variant="contained"
                                color="primary"
                                className="mr-8"
                                type="submit"
                                style={isSaveButtonFocused ? highlightStyle : {}}
                                onFocus={() => setIsSaveButtonFocused(true)}
                                onBlur={() => setIsSaveButtonFocused(false)}
                            >
                                {t("save")}
                            </Button>
                            <Button
                                variant="contained"
                                color="primary"
                                className="mr-8"
                                onClick={handleClose}
                                style={isCloseButtonFocused ? highlightStyle : {}}
                                onFocus={() => setIsCloseButtonFocused(true)}
                                onBlur={() => setIsCloseButtonFocused(false)}
                            >
                                {t("cancel")}
                            </Button>
                        </CardActions>
                        <Controller
                            control={control}
                            name="users"
                            render={({ field: { onChange, value } }) => (
                                <Autocomplete
                                    multiple
                                    id="users"
                                    className={MenuProps}
                                    options={users}
                                    disableCloseOnSelect
                                    getOptionLabel={(option) => option.label}
                                    renderOption={(_props, option, { selected }) => (
                                        <li {..._props}>
                                            <Checkbox style={{ marginRight: 8 }} checked={selected} />
                                            <div>
                                                <ListItemText primary={option.label} />
                                                <Typography variant="body2" color="textSecondary">
                                                    {option.email}
                                                </Typography>
                                            </div>
                                        </li>
                                    )}
                                    value={value || []}
                                    onChange={(event, newValue) => {
                                        onChange(newValue);
                                    }}
                                    fullWidth
                                    renderInput={(params) => (
                                        <TextField {...params} label={t("users")} placeholder={t("selectUsers")} inputRef={inputRef} />
                                    )}
                                    onClose={handleDropdownClose}
                                    onOpen={handleDropdownOpen}
                                    open={dropdownOpen}
                                />
                            )}
                        />
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
});

export default AddIncidentSecurity;