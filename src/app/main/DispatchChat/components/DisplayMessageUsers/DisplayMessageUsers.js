
import { useTheme, makeStyles } from "@mui/styles";
import Typography from "@mui/material/Typography";
import React, { useMemo, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import DisplayGroipList from "../DispalyGruopList/DisplayGroipList";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import { ErrorBoundary } from 'react-error-boundary';
import DisplayUserList from "../DisplayUserList/DisplayUserList";
import Badge from '@mui/material/Badge';
import MarkunreadIcon from '@mui/icons-material/Markunread';
import CampaignIcon from '@mui/icons-material/Campaign';
import { ClearItem } from '../../../store/dispatchChatSlice';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Grid from '@mui/material/Grid';
import { styled } from '@mui/material/styles';
import { setID, getMessageUserList } from '../../../store/dispatchChatSlice';
import Divider from '@mui/material/Divider';
import { useTranslation } from 'react-i18next';
import CircularProgressLoader from "src/app/main/SharedComponents/CircularProgressLoader/CircularProgressLoader";
import DepartmentChat from "../DepartmentChat/DepartmentChat";
import MessageNotification from "src/app/main/SharedComponents/MessageNotification/MessageNotification";

let departmentCount = 0;
const useStyles = makeStyles((theme) => ({
    expand: {
        transform: "rotate(0deg)",
        justifyContent: "end",
        transition: theme.transitions.create("transform", {
            duration: theme.transitions.duration.shortest,
        }),
    },
    expandOpen: {
        transform: "rotate(180deg)",
    },
    title: {
        fontSize: 18,
        fontStyle: 'medium',
        paddingTop: '4px',
        paddingLeft: '16px'
    },
    titleResolution: {
        fontSize: 14,
        fontStyle: 'medium',
        paddingTop: '4px',
        // paddingLeft: '10px'
    },

}));

const title = {
    fontSize: 18,
    fontStyle: 'medium',
    paddingTop: '4px',
    // paddingLeft: '16px'
}

const titleResolution = {
    fontSize: 14,
    fontStyle: 'medium',
    paddingTop: '4px',
    // paddingLeft: '10px'
}

const StyledListItem = styled(ListItem)(({ theme, active }) => ({
    ...(active && {
        backgroundColor: theme.palette.background.paper,
    }),
}));

function DisplayMessageUsers(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const classes = useStyles(props);

    const navbarTheme = useSelector(selectNavbarTheme);
    const nav_css = {
        backgroundColor: navbarTheme.palette.primary.main,
        color: navbarTheme.palette.primary.contrastText,
    }
    const [currentRPSUserDetails, setCurrentRPSUserDetails] = useState(JSON.parse(localStorage.getItem('RPSUserDetails')));

    const chatResultNotifications = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.Result);
    const unreadMessage = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.unreadMessage);
    const unreadMessageFlag = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.unreadMessageFlag);
    const LoginName = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.LoginName);
    const ChatID = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.ChatID);
    const [SelectedUserName, setSelectedUserName] = useState("")
    const [GropuName, setGropuName] = useState("")
    const [AgencyName, setAgencyName] = useState(null);
    const [Flag, setFlag] = useState(false)
    const [Flags, setFlags] = useState(false)
    const [result, setResult] = useState(unreadMessage);
    const user = useSelector(({ auth }) => auth.user);
    const [expanded, setExpanded] = useState(null);
    const userChatStatus = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.userChatStatus);

    const handleAccordionChange = (panel) => (event, isExpanded) => {
        setExpanded(isExpanded ? panel : null);
    };

    useEffect(() => {
        setResult(unreadMessage)
    }, [unreadMessageFlag]);

    useEffect(() => {

    }, [userChatStatus]);

    useEffect(() => {
        dispatch(getMessageUserList());
    }, []);

    function onClickSetLoginName() {
        {
            props.MessageUsers.filter(name => name.userName.trim() == LoginName).map((data, index) => {
                showSelectedUser(data, true)
            })
        }
    }

    function onClickSetCahtID() {
        {
            props.MessageUsers.filter(name => name.userAgency.trim() == ChatID[0] && name.groupName.trim() == ChatID[1]).map((data, index) => {
                showSelectedGroup(data, true)
            })
        }
    }

    useEffect(() => {
        onClickSetLoginName()
    }, [LoginName]);

    useEffect(() => {
        onClickSetCahtID()
    }, [ChatID]);

    useEffect(() => {
    }, [props.IsOnlineUsers]);

    useEffect(() => {
        if (chatResultNotifications !== '') {
            setResult(chatResultNotifications)
        }
    }, [chatResultNotifications]);

    const showSelectedUser = (user, flag) => {
        debugger;
        props.userDetails(user, flag);
        setSelectedUserName(user.rpsUserID)
        setGropuName(null)
        setAgencyName(null)
        setFlag(false)
        setFlags(false)
    };

    const showSelectedGroup = (group, flag) => {
        props.groupDetails(group, flag);
        setGropuName(group.groupName);
        setAgencyName(group.userAgency);
        setSelectedUserName(null)
        setFlag(false)
        setFlags(false)
    };

    const showSelectedDepartment = (group, flag) => {
        props.departmentDetails(group, flag);
        setAgencyName(group.userAgency);
        setGropuName(null);
        setSelectedUserName(null);
        setFlag(false);
        setFlags(false);
    };

    const onSetResult = () => {
        setResult([]);
    };

    function handleDismiss(id) {
        dispatch(ClearItem(id));
    }

    function showUnreadMessages(flag) {
        setFlag(flag)
        setFlags(false)
        setGropuName("")
        setAgencyName(null)
        setSelectedUserName("")
        dispatch(setID(1));
        props.showUnreadMessages(flag);
    }

    function showBroadcastMessages(flag) {
        setFlags(flag)
        setFlag(false)
        setGropuName("")
        setAgencyName(null)
        setSelectedUserName("")
        dispatch(setID(1));
        props.showBroadcastMessages(flag, false);
    }

    function getFlagValue(rpsUserID) {
        let x = userChatStatus.filter(x => x.userId == rpsUserID.toString())
        if (x.length > 0) {
            return true
        }
        else {
            return false
        }
    }

    function getAgencyFlagValue(userAgency) {
        let userData = props.MessageUsers.filter(x => x.userAgency == userAgency)
        const mappedUsers = userChatStatus.map((x) => {
            const filteredMessages = userData.filter((data) => x.userId === data.rpsUserID.toString());

            // Check if filteredMessages array is not empty before including in mappedUsers
            if (filteredMessages.length > 0) {
                return filteredMessages
            }

            // Return null or undefined if you want to exclude empty arrays
            return null;
        }).filter(Boolean); // Remove null or undefined entries from the final array

        if (mappedUsers.length > 0) {
            return true
        }
        else {
            return false
        }
    }

    function getGroupFlagValue(groupName) {
        let userData = props.MessageUsers.filter(x => x.groupName == groupName)
        const mappedUsers = userChatStatus.map((x) => {
            const filteredMessages = userData.filter((data) => x.userId === data.rpsUserID.toString());

            // Check if filteredMessages array is not empty before including in mappedUsers
            if (filteredMessages.length > 0) {
                return filteredMessages
            }

            // Return null or undefined if you want to exclude empty arrays
            return null;
        }).filter(Boolean); // Remove null or undefined entries from the final array

        if (mappedUsers.length > 0) {
            return true
        }
        else {
            return false
        }
    }

    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.isloading);
    const [loading, setLoading] = useState();

    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);


    function getDepartmentUnreadCount(departmentName) {
        departmentCount = unreadMessage.filter(item => item.channel === departmentName).length
    }

    return (
        <div className="flex flex-col flex-auto h-full">
            {loading && < CircularProgressLoader loading={loading} />}
            {user.data.userAccess !== undefined && (user.data.id !== '' && user.data.userAccess[0].BroadcastMessages) &&
                // BroadcastMessages
                <>
                    <StyledListItem
                        onClick={() => showBroadcastMessages(true)}
                        className="listheight"
                        style={Flags == true
                            ? { backgroundColor: navbarTheme.palette.secondary.light }
                            : { backgroundColor: navbarTheme.palette.background.paper }
                        }
                    >
                        <ListItemText classes={{ root: "min-w-px ", primary: "font-medium text-14", secondary: "truncate", }} >
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                    {navbarTheme.palette.mode == "dark" ?
                                        <Typography className={window.innerWidth > 1612 ? classes.title : classes.titleResolution}>
                                            <Badge badgeContent={0} color="primary">
                                                {t("broadcastMessages")} - <CampaignIcon />
                                            </Badge>
                                        </Typography>
                                        :
                                        <Typography className={window.innerWidth > 1612 ? classes.title : classes.titleResolution} color="primary.main">
                                            <Badge badgeContent={0} color="primary">
                                                {t("broadcastMessages")} - <CampaignIcon color="primary" />
                                            </Badge>
                                        </Typography>
                                    }
                                </Grid>
                            </Grid>
                        </ListItemText>
                    </StyledListItem>
                    <Divider />
                </>
            }

            {/* UnreadMessages */}
            <StyledListItem
                button
                className="listheight"
                onClick={() => showUnreadMessages(true)}
                style={Flag == true
                    ? { backgroundColor: navbarTheme.palette.secondary.light }
                    : { backgroundColor: navbarTheme.palette.background.paper }
                }
            >
                <ListItemText classes={{ root: "min-w-px px-4", primary: "font-medium text-14", secondary: "truncate", }} >
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                            {navbarTheme.palette.mode == "dark" ?
                                <Typography className={window.innerWidth > 1612 ? classes.title : classes.titleResolution}>
                                    <Badge badgeContent={unreadMessage.length > 0 ? unreadMessage.length : 0} color="primary">
                                        {t("unreadMessages")} - <MarkunreadIcon />
                                    </Badge>
                                </Typography>
                                :
                                <Typography className={window.innerWidth > 1612 ? classes.title : classes.titleResolution} color="primary.main">
                                    <Badge badgeContent={unreadMessage.length > 0 ? unreadMessage.length : 0} color="primary">
                                        {t("unreadMessages")} - <MarkunreadIcon color="primary" />
                                    </Badge>
                                </Typography>
                            }
                        </Grid>
                    </Grid>
                </ListItemText>
            </StyledListItem>

            {props.IsOnlineUsers ?
                props.UniqueAgencyGroup?.map(function (userAgencyItem, index) {
                    return (
                        getAgencyFlagValue(userAgencyItem.userAgency) &&
                        <Accordion elevation={0}>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel2a-content"
                                id={index}
                            >
                                <>
                                    <div
                                        style={AgencyName == userAgencyItem.userAgency
                                            ? { backgroundColor: navbarTheme.palette.secondary.light, width: "100%" }
                                            : { backgroundColor: navbarTheme.palette.background.paper, width: "100%" }
                                        } key={index} onClick={() => showSelectedDepartment(userAgencyItem, true)}>
                                        {navbarTheme.palette.mode == "dark" ?
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                    <span className='whitespace-nowrap pl-8'
                                                        style={window.innerWidth < 1612 ? titleResolution : title}
                                                    >
                                                        {userAgencyItem.userAgency === "" ? "Not Available" : userAgencyItem.userAgency}
                                                    </span>
                                                    {/* {Object.keys(data).length !== 0 && */}
                                                    {getDepartmentUnreadCount(userAgencyItem.userAgency) && departmentCount > 0 &&
                                                        <div style={{ 'padding-left': '330px' }}>
                                                            <ErrorBoundary
                                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="MessageNotification" />}
                                                                onReset={() => { }}
                                                            >
                                                                <MessageNotification notificationcount={departmentCount} />
                                                            </ErrorBoundary>
                                                        </div>
                                                    }
                                                    {/* } */}
                                                </Grid>
                                            </Grid>
                                            :
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                    <span className='whitespace-nowrap pl-8'
                                                        style={window.innerWidth < 1612 ? titleResolution : title} color="primary.main"
                                                    >
                                                        {userAgencyItem.userAgency === "" ? "Not Available" : userAgencyItem.userAgency}
                                                    </span>
                                                    {/* {Object.keys(data).length !== 0 && */}
                                                    {getDepartmentUnreadCount(userAgencyItem.userAgency) && departmentCount > 0 &&
                                                        <div style={{ 'padding-left': '330px' }}>
                                                            <ErrorBoundary
                                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="MessageNotification" />}
                                                                onReset={() => { }}
                                                            >
                                                                <MessageNotification notificationcount={departmentCount} />
                                                            </ErrorBoundary>
                                                        </div>
                                                    }
                                                    {/* } */}
                                                </Grid>
                                            </Grid>
                                        }
                                    </div>
                                </>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography>
                                    {props.UniqueGroup.filter(name => name.userAgency == userAgencyItem.userAgency).sort((a, b) => a.groupName.localeCompare(b.groupName, "en", { numeric: true })).map((contact, index) => {
                                        return (
                                            getGroupFlagValue(contact.groupName) &&
                                            <>
                                                <Accordion elevation={0}>
                                                    <AccordionSummary
                                                        expandIcon={<ExpandMoreIcon />}
                                                        aria-controls="panel2a-content"
                                                        id={index}
                                                    >
                                                        <div
                                                            style={GropuName == contact.groupName && AgencyName == contact.userAgency
                                                                ? { backgroundColor: navbarTheme.palette.secondary.light, width: "100%" }
                                                                : { backgroundColor: navbarTheme.palette.background.paper, width: "100%" }
                                                            } key={index} onClick={() => showSelectedGroup(contact, true)}>
                                                            <ErrorBoundary
                                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="DisplayGroipList" />} onReset={() => { }}>
                                                                <DisplayGroipList unreadMessage={unreadMessage} groupUser={contact} selectedchannel={props.selectedchannel}>
                                                                </DisplayGroipList>
                                                            </ErrorBoundary>
                                                        </div>
                                                    </AccordionSummary>
                                                    {
                                                        props.MessageUsers.filter(name => name.groupName == contact.groupName && name.userAgency === contact.userAgency && name.rpsUserID !== currentRPSUserDetails.RPSUserID).sort((a, b) => a.userName.localeCompare(b.userName, "en", { numeric: true })).map((data, index) => {
                                                            return (
                                                                getFlagValue(data.rpsUserID) &&
                                                                <AccordionDetails>
                                                                    <div
                                                                        style={SelectedUserName == data.rpsUserID
                                                                            ? { backgroundColor: navbarTheme.palette.secondary.light, marginLeft: "50px" }
                                                                            : { backgroundColor: navbarTheme.palette.background.paper, marginLeft: "50px" }
                                                                        }
                                                                        key={index} onClick={() => showSelectedUser(data, true)}>
                                                                        <ErrorBoundary
                                                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="DisplayUserList" />} onReset={() => { }}>
                                                                            <DisplayUserList IsOnlineUsers={props.IsOnlineUsers} unreadMessage={unreadMessage} users={data} selectedchannel={props.selectedchannel} >
                                                                            </DisplayUserList>
                                                                        </ErrorBoundary>
                                                                    </div>
                                                                </AccordionDetails>
                                                            );
                                                        })
                                                    }
                                                </Accordion>
                                            </>
                                        );
                                    })}
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                    )
                })
                :

                props.UniqueAgencyGroup.map(function (userAgencyItem, index) {
                    return (
                        <>
                            <Accordion elevation={0}>
                                <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    aria-controls="panel2a-content"
                                    id={index}
                                >
                                    <>
                                        <div
                                            style={AgencyName == userAgencyItem.userAgency
                                                ? { backgroundColor: navbarTheme.palette.secondary.light, width: "100%" }
                                                : { backgroundColor: navbarTheme.palette.background.paper, width: "100%" }
                                            } key={index} onClick={() => showSelectedDepartment(userAgencyItem, true)}>
                                            {navbarTheme.palette.mode == "dark" ?
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                        <span className='whitespace-nowrap pl-8'
                                                            style={window.innerWidth < 1612 ? titleResolution : title}
                                                        >
                                                            {userAgencyItem.userAgency === "" ? "Not Available" : userAgencyItem.userAgency}
                                                        </span>
                                                        {/* {Object.keys(data).length !== 0 && */}
                                                        {getDepartmentUnreadCount(userAgencyItem.userAgency) && departmentCount > 0 &&
                                                            <div style={{ 'padding-left': '330px' }}>
                                                                <ErrorBoundary
                                                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="MessageNotification" />}
                                                                    onReset={() => { }}
                                                                >
                                                                    <MessageNotification notificationcount={departmentCount} />
                                                                </ErrorBoundary>
                                                            </div>
                                                        }
                                                        {/* } */}
                                                    </Grid>
                                                </Grid>
                                                :
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                        <span className='whitespace-nowrap pl-8'
                                                            style={window.innerWidth < 1612 ? titleResolution : title} color="primary.main"
                                                        >
                                                            {userAgencyItem.userAgency === "" ? "Not Available" : userAgencyItem.userAgency}
                                                        </span>
                                                        {/* {Object.keys(data).length !== 0 && */}
                                                        {getDepartmentUnreadCount(userAgencyItem.userAgency) && departmentCount > 0 &&
                                                            <div style={{ 'padding-left': '330px' }}>
                                                                <ErrorBoundary
                                                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="MessageNotification" />}
                                                                    onReset={() => { }}
                                                                >
                                                                    <MessageNotification notificationcount={departmentCount} />
                                                                </ErrorBoundary>
                                                            </div>
                                                        }
                                                        {/* } */}
                                                    </Grid>
                                                </Grid>
                                            }
                                        </div>
                                    </>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Typography>
                                        {props.UniqueGroup.filter(name => name.userAgency == userAgencyItem.userAgency).sort((a, b) => a.groupName.localeCompare(b.groupName, "en", { numeric: true })).map((contact, index) => {
                                            return (
                                                <>
                                                    <Accordion elevation={0}>
                                                        <AccordionSummary
                                                            expandIcon={<ExpandMoreIcon />}
                                                            aria-controls="panel2a-content"
                                                            id={index}
                                                        >
                                                            <div
                                                                style={GropuName == contact.groupName && AgencyName == contact.userAgency
                                                                    ? { backgroundColor: navbarTheme.palette.secondary.light, width: "100%" }
                                                                    : { backgroundColor: navbarTheme.palette.background.paper, width: "100%" }
                                                                } key={index} onClick={() => showSelectedGroup(contact, true)}>
                                                                <ErrorBoundary
                                                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="DisplayGroipList" />} onReset={() => { }}>
                                                                    <DisplayGroipList
                                                                        unreadMessage={unreadMessage}
                                                                        groupUser={contact}
                                                                        selectedchannel={props.selectedchannel}
                                                                    >
                                                                    </DisplayGroipList>
                                                                </ErrorBoundary>
                                                            </div>
                                                        </AccordionSummary>
                                                        {props.MessageUsers.filter(name => name.groupName == contact.groupName && name.userAgency === contact.userAgency && name.rpsUserID !== currentRPSUserDetails.RPSUserID).sort((a, b) => a.userName.localeCompare(b.userName, "en", { numeric: true })).map((data, index) => {
                                                            return (
                                                                <AccordionDetails>
                                                                    <div
                                                                        style={SelectedUserName == data.rpsUserID
                                                                            ? { backgroundColor: navbarTheme.palette.secondary.light, marginLeft: "50px" }
                                                                            : { backgroundColor: navbarTheme.palette.background.paper, marginLeft: "50px" }
                                                                        }
                                                                        key={index} onClick={() => showSelectedUser(data, true)}>
                                                                        <ErrorBoundary
                                                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="DisplayUserList" />} onReset={() => { }}>
                                                                            <DisplayUserList IsOnlineUsers={props.IsOnlineUsers} unreadMessage={unreadMessage} users={data} selectedchannel={props.selectedchannel} >
                                                                            </DisplayUserList>
                                                                        </ErrorBoundary>
                                                                    </div>
                                                                </AccordionDetails>
                                                            );
                                                        })}
                                                    </Accordion>
                                                </>
                                            );
                                        })}
                                    </Typography>
                                </AccordionDetails>
                            </Accordion>
                        </>
                    )
                })
            }
        </div>
    );
}

export default DisplayMessageUsers;