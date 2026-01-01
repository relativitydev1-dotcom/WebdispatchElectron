import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import React, { useState, useEffect, useRef } from 'react';
import { makeStyles } from '@mui/styles';
import { useDispatch, useSelector } from 'react-redux';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import "./dispatchChat.css"
import FormControl from '@mui/material/FormControl';
import {
    getMessageUserList, setselectedUserID, getChatList, getUserChatHistory, getGroupChatHistory, getBroadCastChatHistory, getUnreadMessage, SetChatNotification,
    getAgencyChatHistory,
    SetIsOnline,
} from '../store/dispatchChatSlice';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import DisplayMessageUsers from './components/DisplayMessageUsers/DisplayMessageUsers';
import { createChannel, presence } from '../utils/utils';
import UserChat from './components/Chat/UserChat/UserChat';
import GroupChat from './components/Chat/GroupChat/GroupChat';
import { getIcon } from "src/app/main/utils/utils";
import Avatar from "@mui/material/Avatar";
import ChatFirstScreen from './components/ChatFirstScreen/ChatFirstScreen';
import UnreadMessages from './components/UnreadMessages/unreadMessages';
import ContactAvatar from './components/DisplayUserList/ContactAvatar';
import BroadcastMessages from './components/BroadcastMessages/BroadcastMessages';
import { useTranslation } from 'react-i18next';
import ToggleButton from '../components/ToggleButton/ToggleButton';
import { Backdrop } from '@mui/material';
import FuseLoading from '@fuse/core/FuseLoading';
import CircularProgressLoader from '../SharedComponents/CircularProgressLoader/CircularProgressLoader';
import DepartmentChat from './components/DepartmentChat/DepartmentChat';


const useStyles = makeStyles((theme) => ({
    rootTab: {
        flexGrow: 1,
        width: '100%',
        backgroundColor: theme.palette.background.paper,
    },
    root: { maxWidth: 345, },
    media: {
        height: 0, paddingTop: '56.25%',
        minWidth: 275
    },

    title: { fontSize: 20, fontStyle: 'bold', textAlign: 'center', paddingTop: '6px', paddingLeft: '4px' },
    titleResolution: { fontSize: 15, fontStyle: 'bold', textAlign: 'center', paddingTop: '6px', paddingLeft: '4px' },
    lefttitle: { fontSize: 20, fontStyle: 'bold', textAlign: 'left', paddingTop: '6px', paddingLeft: '4px', },
    titleRight: { fontSize: 12, fontStyle: 'medium', textAlign: 'center', },
    //scrollDiv: { overflow: "scroll", height: window.innerHeight - 114 },
    expand: {
        transform: 'rotate(0deg)', transition: theme.transitions.create('transform', {
            duration: theme.transitions.duration.shortest,
        }),
    },
    expandOpen: { transform: 'rotate(180deg)', },
    buttonGroupRoot: { display: 'flex', flexDirection: 'column', alignItems: 'center', },
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
    darkOff: { color: 'blue' },
    darkOn: { color: 'red' }
}));

const divstyle = {
    overflow: 'auto',
    scrollBehavior: 'smooth',
    height: window.innerHeight - 150
};

let data;
function dispatchChat(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const classes = useStyles(props);
    const [currentRPSUserDetails, setCurrentRPSUserDetails] = useState(JSON.parse(localStorage.getItem('RPSUserDetails')));
    const navbarTheme = useSelector(selectNavbarTheme);
    const nav_css = {
        backgroundColor: navbarTheme.palette.primary.main,
        color: navbarTheme.palette.primary.contrastText,
    }
    const user = useSelector(({ auth }) => auth.user);
    const MessageUsers = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.messageUserdata);
    const UniqueAgencyGroup = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.uniqueAgencyObjArray);
    const UniqueGroup = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.uniqueGroupObjArray);
    const selectedUserId = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.selectedUserId);
    const Result = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.Result);
    const group = JSON.parse(localStorage.getItem('group')) === null ? [] : JSON.parse(localStorage.getItem('group'));
    const unreadMessage = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.unreadMessage);
    const userChatStatus = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.userChatStatus);
    const isOnlineState = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.isOnline);
    const [isUserChat, SetIsUserChat] = useState(false);
    const [isGroupChat, SetIsGroupChat] = useState(false);
    const [isDepartmentChat, setIsDepartmentChat] = useState(false);
    const [isOnline, setIsOnline] = useState(false);
    const [selectedchannel, SetChannel] = useState("")
    const [broadcastSelectedchannel, SetBroadcastChannel] = useState('');
    const [agency, setAgency] = useState("");
    const code = localStorage.getItem('agencyCode');

    useEffect(() => {
        let userID = currentRPSUserDetails.RPSUserID.toString()
        dispatch(getMessageUserList());
        dispatch(getUnreadMessage(userID));
    }, []);

    useEffect(() => {
        dispatch(getMessageUserList());
    }, [isUserChat]);

    useEffect(() => {
        // console.log(unreadMessage);
    }, [unreadMessage]);

    let selectedUserName = MessageUsers.filter(x => x.rpsUserID == selectedUserId);

    const [flags, setFlag] = useState(false);
    const [flag, setFlags] = useState(false);

    const selectedUserData = (user, flag) => {
        dispatch(getUnreadMessage(currentRPSUserDetails.RPSUserID.toString()));
        const agencyCode = localStorage.getItem('agencyCode');
        let channel = createChannel(agencyCode, user.rpsUserID, currentRPSUserDetails.RPSUserID);
        localStorage.setItem('channel', channel);
        localStorage.setItem('groupName', null);
        SetIsGroupChat(false);
        setIsDepartmentChat(false);
        SetIsUserChat(true);
        SetChannel(channel);
        let chatNotification = 0;
        let chatNotificationObject = {};
        chatNotificationObject = { [channel]: chatNotification };
        dispatch(SetChatNotification(chatNotificationObject));
        data = {
            sendTo: [{
                rpsUserID: user.rpsUserID.toString(),
                userName: user.userName.trim(),
                isRead: false
            }
            ],
            sendFrom: currentRPSUserDetails.userName,
            senderName: currentRPSUserDetails.RPSName,
            agencyName: user.userAgency,
            groupName: "",
            channel: "",
            chatkey: "",
            senderId: currentRPSUserDetails.RPSUserID.toString(),
            agencyCode: code,
        }
        dispatch(getUserChatHistory(channel, currentRPSUserDetails));
        localStorage.setItem('RPSUserID', user.rpsUserID);
        dispatch(setselectedUserID(user));
        setFlag(false)
        setFlags(false)
    };

    const redirectUnreadMsg = (user, flag) => {
        let MsgFrom = MessageUsers.filter(x => x.rpsUserID.toString() === user.senderId);
        let channel = user.channel;
        localStorage.setItem('channel', channel);
        localStorage.setItem('groupName', null);
        SetIsGroupChat(false);
        setIsDepartmentChat(false);
        SetIsUserChat(true);
        SetChannel(channel);
        let chatNotification = 0;
        let chatNotificationObject = {};
        chatNotificationObject = { [channel]: chatNotification };
        dispatch(SetChatNotification(chatNotificationObject));
        data = {
            sendTo: [{
                rpsUserID: MsgFrom[0].rpsUserID.toString(),
                userName: MsgFrom[0].userName.trim(),
                isRead: false
            }],
            sendFrom: currentRPSUserDetails.userName,
            senderName: currentRPSUserDetails.RPSName,
            agencyName: MsgFrom[0].userAgency,
            groupName: "",
            channel: "",
            chatkey: "",
            senderId: currentRPSUserDetails.RPSUserID.toString(),
            agencyCode: code,
        }
        dispatch(getUserChatHistory(channel, currentRPSUserDetails));
        localStorage.setItem('RPSUserID', MsgFrom[0].rpsUserID);
        dispatch(setselectedUserID(MsgFrom[0]));
        setFlag(false)
        setFlags(false)
    };

    const selectedGroupData = (group, flag) => {
        dispatch(getUnreadMessage(currentRPSUserDetails.RPSUserID.toString()));
        let groupUserData = MessageUsers.filter(user => user.groupName === group.groupName)
        SetChannel("");
        localStorage.setItem('channel', null);
        setAgency(group.userAgency)
        let chatNotification = 0
        let chatNotificationObject = {}
        chatNotificationObject = { [group.userAgency + "-" + group.groupName]: chatNotification }
        dispatch(SetChatNotification(chatNotificationObject))
        data = {
            sendTo: groupUserData.map(user => ({
                rpsUserID: user.rpsUserID.toString(),
                userName: user.userName.trim(),
                isRead: user.rpsUserID.toString() !== currentRPSUserDetails.RPSUserID.toString() ? false : true
            })),
            sendFrom: currentRPSUserDetails.userName,
            senderName: currentRPSUserDetails.RPSName,
            agencyName: group.userAgency,
            groupName: group.userAgency + " - " + group.groupName,
            channel: group.userAgency + "-" + group.groupName,
            chatkey: "",
            senderId: currentRPSUserDetails.RPSUserID.toString(),
            agencyCode: code,
        }
        localStorage.setItem('groupName', data.groupName);
        dispatch(getGroupChatHistory(data.groupName));
        dispatch(setselectedUserID(group));
        SetIsGroupChat(true);
        setIsDepartmentChat(false);
        SetIsUserChat(false);
        setFlag(false)
        setFlags(false)
    };

    const redirectUnreadGroupMsg = (group, flag) => {
        let groupName = group.groupName.split(" - ");
        let groupUserData = MessageUsers.filter(user => user.groupName === groupName[1]);
        SetChannel("");
        localStorage.setItem('channel', null);
        setAgency(group.agencyName);
        let chatNotification = 0
        let chatNotificationObject = {}
        chatNotificationObject = { [group.groupName]: chatNotification }
        dispatch(SetChatNotification(chatNotificationObject))
        data = {
            sendTo: groupUserData.map(user => ({
                rpsUserID: user.rpsUserID.toString(),
                userName: user.userName.trim(),
                isRead: user.rpsUserID.toString() !== currentRPSUserDetails.RPSUserID.toString() ? false : true
            })),
            sendFrom: currentRPSUserDetails.userName,
            senderName: currentRPSUserDetails.RPSName,
            agencyName: group.agencyName,
            groupName: group.groupName,
            channel: group.channel,
            chatkey: "",
            senderId: currentRPSUserDetails.RPSUserID.toString(),
            agencyCode: code,
        }
        localStorage.setItem('groupName', data.groupName);
        dispatch(getGroupChatHistory(data.groupName));
        dispatch(setselectedUserID(groupUserData[0]));
        SetIsGroupChat(true);
        setIsDepartmentChat(false);
        SetIsUserChat(false);
        setFlag(false)
        setFlags(false)
    };

    const selectedDepartmentData = (agency, flag) => {
        dispatch(getUnreadMessage(currentRPSUserDetails.RPSUserID.toString()));
        setAgency(agency.userAgency);
        dispatch(getAgencyChatHistory(agency.userAgency));
        dispatch(setselectedUserID(agency));
        setIsDepartmentChat(true);
        SetIsUserChat(false);
        SetIsGroupChat(false);
        setFlag(false);
        setFlags(false);
    };

    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.isloading);
    const [loading, setLoading] = useState();

    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);

    function showUnreadMessages(flag) {
        localStorage.setItem('channel', null);
        localStorage.setItem('groupName', null);
        dispatch(getUnreadMessage(currentRPSUserDetails.RPSUserID.toString()));
        setFlag(flag);
    }

    function showBroadcastMessages(flags, flag) {
        localStorage.setItem('channel', null);
        SetBroadcastChannel("Broadcast");
        let userName = currentRPSUserDetails.userName
        dispatch(getBroadCastChatHistory(userName, "Broadcast"));
        setFlags(flags)
        setFlag(flag)
    }

    function parentCallback(value) {
        dispatch(SetIsOnline(value))
    }

    useEffect(() => {
        setIsOnline(isOnlineState)
    }, [isOnlineState]);

    return (
        <Grid container >
            {/* <Backdrop className={classes.backdrop} open={loading}>
                <FuseLoading variant="determinate" />
            </Backdrop> */}
            {loading && < CircularProgressLoader loading={loading} />}
            <Grid container>
                <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <div>
                        <Card className={classes.cardRoot} variant="outlined">
                            <CardContent className='p-13 flex flex-cols' style={nav_css}>
                                <div className="flex flex-cols justify-left">
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="ContactAvatar" />} onReset={() => { }}>
                                        <ContactAvatar className="flex fles-cols justify-left text-64" profilePic={user.data.profilePic} users={currentRPSUserDetails.RPSName} contact={currentRPSUserDetails.RPSName ? "online" : ""} />
                                    </ErrorBoundary>
                                    <Typography className={window.innerWidth > 1612 ? classes.title : classes.titleResolution} variant="h3">
                                        {currentRPSUserDetails.RPSName}
                                    </Typography>
                                </div>
                                <div className="flex flex-cols justify-right pl-72" >
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="ToggleButton" />} onReset={() => { }}>
                                        <ToggleButton
                                            style={{ backgroundColor: navbarTheme.palette.secondary.light }}
                                            toggleValue={isOnline} switchName={t("showOnlineUsers")}
                                            parentCallback={parentCallback} />
                                    </ErrorBoundary>
                                </div>
                            </CardContent>
                        </Card>
                        <Card style={divstyle} id="scrollableDiv">
                            <CardContent>
                                <div className={classes.buttonGroupRoot}>
                                    <FormControl style={{ margin: '1px' }} fullWidth>
                                        {MessageUsers.length > 0 &&
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="DisplayMessageUsers" />} onReset={() => { }}>
                                                <DisplayMessageUsers
                                                    MessageUsers={MessageUsers}
                                                    UniqueAgencyGroup={UniqueAgencyGroup}
                                                    UniqueGroup={UniqueGroup}
                                                    currentRPSUserDetails={currentRPSUserDetails}
                                                    userDetails={selectedUserData}
                                                    groupDetails={selectedGroupData}
                                                    departmentDetails={selectedDepartmentData}
                                                    selectedchannel={selectedchannel}
                                                    showUnreadMessages={showUnreadMessages}
                                                    showBroadcastMessages={showBroadcastMessages}
                                                    IsOnlineUsers={isOnline}
                                                    userChatStatus={userChatStatus}
                                                />
                                            </ErrorBoundary>
                                        }
                                    </FormControl>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </Grid>
                {/* UnreadMessages */}
                {flags == true && selectedUserId !== 0 &&
                    <Grid item xs={9} sm={9} md={9} lg={9} xl={9}>
                        <div>
                            <Card className={classes.cardRoot} variant="outlined">
                                <CardContent className='p-13' style={nav_css}>
                                    <div className="flex flex-cols justify-left">
                                        <Avatar src={getIcon('defaultuser')} alt={currentRPSUserDetails.RPSName}>
                                        </Avatar>
                                        <Typography className={window.innerWidth > 1612 ? classes.title : classes.titleResolution} variant="h3">
                                            {t("unreadMessages")}
                                        </Typography>
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent>
                                    <div className={classes.buttonGroupRoot}>
                                        <FormControl style={{ margin: '1px' }} fullWidth>
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="UnreadMessages" />} onReset={() => { }}>
                                                <UnreadMessages
                                                    Result={Result}
                                                    currentRPSUserDetails={currentRPSUserDetails}
                                                    userDetails={redirectUnreadMsg}
                                                    groupDetails={redirectUnreadGroupMsg}
                                                    departmentDetails={selectedDepartmentData}
                                                />
                                            </ErrorBoundary>
                                        </FormControl>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </Grid>
                }
                {/* BroadcastMessages */}
                {flags == false && flag == true && selectedUserId !== 0 &&
                    <Grid item xs={9} sm={9} md={9} lg={9} xl={9}>
                        <div>
                            <Card className={classes.cardRoot} variant="outlined">
                                <CardContent className='p-13' style={nav_css}>
                                    <div className="flex flex-cols justify-left">
                                        <Avatar src={getIcon('defaultuser')} alt={currentRPSUserDetails.RPSName}>
                                        </Avatar>
                                        <Typography className={window.innerWidth > 1612 ? classes.title : classes.titleResolution} variant="h3">
                                            {t("broadcastMessages")}
                                        </Typography>
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent>
                                    <div className={classes.buttonGroupRoot}>
                                        <FormControl style={{ margin: '1px' }} fullWidth>
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="BroadcastMessages" />} onReset={() => { }}>
                                                <BroadcastMessages
                                                    UniqueGroup={UniqueGroup}
                                                    selectedchannel={broadcastSelectedchannel}
                                                    currentRPSUserDetails={currentRPSUserDetails}
                                                    agency={agency}
                                                    Result={Result}
                                                    group={group}
                                                    MessageUsers={MessageUsers}
                                                    UniqueAgencyGroup={UniqueAgencyGroup}
                                                />
                                            </ErrorBoundary>
                                        </FormControl>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </Grid>
                }
                {selectedUserId !== 0 && flags == false && flag == false ?
                    <Grid item xs={9} sm={9} md={9} lg={9} xl={9}>
                        <div>
                            <Card className={classes.cardRoot} variant="outlined">
                                <CardContent className='p-13' style={nav_css}>
                                    <div className="flex flex-cols justify-left">
                                        {isUserChat &&
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="ContactAvatar" />} onReset={() => { }}>
                                                <ContactAvatar className="flex flex-cols justify-left text-64" users={selectedUserName[0].userName} contact={presence(selectedUserName[0].rpsUserID, userChatStatus)} />
                                            </ErrorBoundary>
                                        }
                                        {isGroupChat &&
                                            <Avatar src={getIcon('defaultuser')}>
                                            </Avatar>
                                        }
                                        {isDepartmentChat &&
                                            <Avatar src={getIcon('defaultuser')}>
                                            </Avatar>
                                        }

                                        <Typography className={window.innerWidth > 1612 ? classes.title : classes.titleResolution} variant="h3">
                                            {isUserChat &&
                                                selectedUserName[0].userName
                                            }
                                            {isGroupChat &&
                                                selectedUserName[0].groupName
                                            }
                                            {isDepartmentChat &&
                                                selectedUserName[0].userAgency
                                            }
                                        </Typography>
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent>
                                    <div className={classes.buttonGroupRoot}>
                                        <FormControl style={{ margin: '1px' }} fullWidth>
                                            {isUserChat &&
                                                <ErrorBoundary
                                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="UserChat" />} onReset={() => { }}>
                                                    <UserChat
                                                        data={data}
                                                        UniqueGroup={UniqueGroup}
                                                        selectedchannel={selectedchannel}
                                                        currentRPSUserDetails={currentRPSUserDetails}
                                                    />
                                                </ErrorBoundary>

                                            }
                                            {isGroupChat &&
                                                <ErrorBoundary
                                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="GroupChat" />} onReset={() => { }}>
                                                    <GroupChat
                                                        data={data}
                                                        UniqueGroup={UniqueGroup}
                                                        selectedchannel={selectedchannel}
                                                        currentRPSUserDetails={currentRPSUserDetails}
                                                    />
                                                </ErrorBoundary>
                                            }
                                            {isDepartmentChat &&
                                                <ErrorBoundary
                                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="DepartmentChat" />} onReset={() => { }}>
                                                    <DepartmentChat
                                                        data={data}
                                                        UniqueGroup={UniqueGroup}
                                                        currentRPSUserDetails={currentRPSUserDetails}
                                                        agency={agency}
                                                        Result={Result}
                                                        group={group}
                                                        MessageUsers={MessageUsers}
                                                        UniqueAgencyGroup={UniqueAgencyGroup}
                                                    />
                                                </ErrorBoundary>
                                            }
                                        </FormControl>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </Grid>
                    :
                    <>
                        {flags == false && flag == false &&
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="ChatFirstScreen" />} onReset={() => { }}>
                                <ChatFirstScreen />
                            </ErrorBoundary>
                        }
                    </>
                }
            </Grid >
        </Grid >
    );
}

export default dispatchChat;
