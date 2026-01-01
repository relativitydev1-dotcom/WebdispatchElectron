import FuseScrollbars from "@fuse/core/FuseScrollbars";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import clsx from "clsx";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { styled, lighten, alpha } from "@mui/material/styles";
import format from 'date-fns/format';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { getIcon } from "src/app/main/utils/utils";
import Avatar from "@mui/material/Avatar";
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import moment from 'moment/moment';
import "./BroadcastMessages.css";
import { useTranslation } from 'react-i18next';
import { saveBroadcastHistories, setDisableInput } from "src/app/main/store/dispatchChatSlice";
import ChatImgaeDisplay from "../Chat/ChatImgaeDisplay/ChatImgaeDisplay";
import ChatAudioPlayer from "../Chat/ChatAudioPlayer/ChatAudioPlayer";
import Tooltip from "@mui/material/Tooltip";
import InputBase from '@mui/material/InputBase';
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import CircularProgressLoader from "src/app/main/SharedComponents/CircularProgressLoader/CircularProgressLoader";

const divstyle = {
    overflow: 'auto',
    scrollBehavior: 'smooth',
    height: window.innerHeight - 170
};

const divstylePadding = {
    padding: window.innerHeight - 920
};

const StyledMessageRow = styled('div')(({ theme }) => ({
    '&.contact': {
        '& .bubble': {
            backgroundColor: theme.palette.secondary.light,
            color: theme.palette.secondary.contrastText,
            borderTopLeftRadius: 5,
            borderBottomLeftRadius: 5,
            borderTopRightRadius: 20,
            borderBottomRightRadius: 20,
            '& .time': {
                marginLeft: 12,
            },
        },
        '&.first-of-group': {
            '& .bubble': {
                borderTopLeftRadius: 20,
            },
        },
        '&.last-of-group': {
            '& .bubble': {
                borderBottomLeftRadius: 20,
            },
        },
    },
    '&.me': {
        '& .bubble': {
            backgroundColor: theme.palette.secondary.light,
            color: theme.palette.secondary.contrastText,
            borderTopLeftRadius: 5,
            borderBottomLeftRadius: 5,
            borderTopRightRadius: 20,
            borderBottomRightRadius: 20,
            '& .time': {
                // justifyContent: 'flex-end',
                // right: 0,
                marginLeft: 12,
            },
        },
        '&.first-of-group': {
            '& .bubble': {
                borderTopRightRadius: 20,
            },
        },

        '&.last-of-group': {
            '& .bubble': {
                borderBottomRightRadius: 20,
            },
        },
    },
    '&.contact + .me, &.me + .contact': {
        // paddingTop: 20,
        // marginTop: 20,
    },
    '&.first-of-group': {
        '& .bubble': {
            borderTopLeftRadius: 20,
            paddingTop: 13,
        },
    },
    '&.last-of-group': {
        '& .bubble': {
            borderBottomLeftRadius: 20,
            paddingBottom: 13,
            '& .time': {
                display: 'flex',
            },
        },
    },
}));

let chat = [];
function BroadcastMessages(props) {
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const chatRef = useRef(null);
    const fileUpload = useRef(null);
    const ckEditorRef = useRef(null);
    const [messageText, setMessageText] = useState('');
    const chatList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.chatList);
    const SetBroadcastChatData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.SetBroadcastChatData);
    const UniqueGroup = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.uniqueGroupObjArray);
    const groups = JSON.parse(localStorage.getItem('group')) === null ? [] : JSON.parse(localStorage.getItem('group'));
    let group = groups.map(item => item.split('-')[1]);
    const code = localStorage.getItem('agencyCode');

    const disableInput = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.disableInput);
    const [inputDisable, setInputDisable] = useState(false);

    useEffect(() => {
        setInputDisable(disableInput);
    }, [disableInput]);

    function getUserList(groupName) {
        let groupUserData = props.MessageUsers.filter(user => user.groupName === groupName)
        let sendTo;
        if (groupUserData.length > 0) {
            sendTo = groupUserData.map(user => ({ rpsUserID: user.rpsUserID.toString(), userName: user.userName.trim(), isRead: user.rpsUserID.toString() !== props.currentRPSUserDetails.RPSUserID.toString() ? false : true }));
        }
        return sendTo;
    }

    async function saveChat(groupName, filedata) {
        let chatkey = Date.now().toString(36) + Math.random().toString(36).substring(2);
        let groupdata;
        let data = []
        let AllData = {
            sendTo: [],
            sendFrom: "",
            senderName: "",
            agencyName: "",
            groupName: "",
            channel: "",
            CreatedAt: new Date(),
            chatkey: "",
            agencyCode: code,
            senderId: props.currentRPSUserDetails.RPSUserID.toString(),
            filedata: null,
            attachmentUrl: null,
            attachmentType: null
        }
        if (groupName !== "Broadcast") {

            groupdata = props.MessageUsers.filter(user => user.groupName === groupName)
            groupdata.forEach(x => (
                AllData.message = messageText,
                AllData.sendTo = getUserList(groupName),
                AllData.sendFrom = props.currentRPSUserDetails.userName,
                AllData.senderName = props.currentRPSUserDetails.RPSName,
                AllData.agencyName = x.userAgency,
                AllData.groupName = x.userAgency + " - " + x.groupName,
                AllData.channel = x.userAgency + "-" + x.groupName + "-" + "Broadcast",
                AllData.chatkey = chatkey,
                AllData.agencyCode = code,
                AllData.senderId = props.currentRPSUserDetails.RPSUserID.toString(),
                AllData.filedata = filedata,
                AllData.attachmentUrl = null,
                AllData.attachmentType = null
            ))
            data.push(AllData);
            return data;
        }
        else {
            AllData.message = messageText,
                AllData.sendTo = [{ rpsUserID: "Broadcast", userName: "Broadcast", isRead: true }],
                AllData.sendFrom = props.currentRPSUserDetails.userName,
                AllData.senderName = props.currentRPSUserDetails.RPSName,
                AllData.agencyName = "Broadcast",
                AllData.groupName = "Broadcast",
                AllData.channel = "Broadcast",
                AllData.chatkey = chatkey,
                AllData.agencyCode = code,
                AllData.senderId = props.currentRPSUserDetails.RPSUserID.toString(),
                AllData.filedata = filedata,
                AllData.attachmentUrl = null,
                AllData.attachmentType = null
            data.push(AllData);
            return data
        }
    }

    const sendMessage = async (message, filedata) => {
        dispatch(setDisableInput(true));
        if (filedata == null) {
            if (message) {
                let saveData = [];
                let broadcastData;
                for (const x of group) {
                    broadcastData = await saveChat(x, filedata);
                    broadcastData.forEach(data => saveData.push(data));
                }
                dispatch(saveBroadcastHistories(saveData));
                scrollToBottom();
                setMessageText("");
            }
        }
        else {
            let saveData = [];
            let broadcastData;
            for (const x of group) {
                broadcastData = await saveChat(x, filedata);
                broadcastData.forEach(data => saveData.push(data));
            }
            dispatch(saveBroadcastHistories(saveData));
            scrollToBottom();
            setMessageText("");
        }
    };

    useEffect(() => {
        scrollToBottom();
        // chat = chatList[props.selectedchannel];
    }, [SetBroadcastChatData, props]);

    function onInputChange(ev) {
        setMessageText(ev.target.value);
    }

    function onMessageSubmit(ev) {
        ev.preventDefault();
        if (messageText === "") {
            return;
        }
        sendMessage(messageText, null);
    }

    function scrollToBottom() {
        if (chatRef.current !== null) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
    }

    async function onFileChange(e) {
        const file = e.target.files[0]
        const formData = new FormData();
        formData.append("file", file);
        if (file) {
            sendMessage("", formData)
        }
    }

    let prevDates = [];
    function getChipDetails(data) {
        const currentDate = format(new Date(data), 'dd MMM yyyy');
        if (!prevDates.includes(currentDate)) {
            prevDates.push(currentDate);
            return currentDate;
        }
        return null;
    }

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.ctrlKey && event.key === 'Enter') {
                event.preventDefault();
                sendMessage(messageText, null);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [sendMessage]);

    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.isloading);
    const [loading, setLoading] = useState();

    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);

    return (
        <div className={clsx('flex flex-1 z-10 flex-col relative')}>
            {/* {loading && < CircularProgressLoader loading={loading} />} */}
            {SetBroadcastChatData ? (
                <div ref={chatRef} className="flex flex-col pt-16 px-16 ltr:pl-56 rtl:pr-56 pb-40" style={divstyle} id="scrollableDiv">
                    {SetBroadcastChatData.map((item, i) => {
                        if (item.sendFrom !== undefined && item.sendFrom !== null) {
                            const chipDetails = getChipDetails(item.CreatedAt);
                            return (
                                <StyledMessageRow
                                    className={clsx(
                                        'flex flex-col grow-0 shrink-0 items-start justify-end relative px-16 pb-4',
                                        { me: item.sendFrom.trim() === props.currentRPSUserDetails.RPSName.trim() },
                                        { contact: item.sendTo[0].userName.trim() !== props.currentRPSUserDetails.RPSName.trim() },
                                        // { "first-of-group": isFirstMessageOfGroup(item, i) },
                                        // { "last-of-group": isLastMessageOfGroup(item, i) },
                                        i + 1 === chat.length && "pb-96"
                                    )}
                                >
                                    {chipDetails !== null &&
                                        < div className="w-full">
                                            <Divider><Chip label={chipDetails} /></Divider>
                                        </div>
                                    }

                                    <div className="flex flex-cols max-w-full">
                                        <Avatar className="avatar absolute ltr:left-0 rtl:right-0 m-0 -mx-32"
                                            src={getIcon('defaultuser')}>
                                        </Avatar>
                                    </div>

                                    <div className="flex relative items-center justify-center max-w-full">
                                        <Typography className="whitespace-nowrap text-13 font-semibold" color="text.secondary">
                                            {item.senderName}
                                        </Typography>

                                        <Typography className="pl-8 whitespace-nowrap" color="text.secondary">
                                            {moment(new Date(item.CreatedAt)).format('h:mm:ss a')}
                                        </Typography>
                                    </div>

                                    <div className="flex relative items-center justify-center max-w-full p-8">
                                        {(item.attachmentType !== null && item.attachmentType === "image") &&
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="ChatImgaeDisplay" />} onReset={() => { }}>
                                                <ChatImgaeDisplay item={item} />
                                            </ErrorBoundary>
                                        }

                                        {item.attachmentType !== null &&
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="ChatAudioPlayer" />} onReset={() => { }}>
                                                <ChatAudioPlayer item={item} />
                                            </ErrorBoundary>
                                        }
                                        <div className="leading-tight whitespace-pre-wrap pl-4 text-red" dangerouslySetInnerHTML={{
                                            __html: item.message.replace(
                                                /(<? *script)/gi,
                                                "illegalscript"
                                            ),
                                        }}></div>
                                    </div>
                                </StyledMessageRow>
                            );
                        }
                    })}
                </div>
            ) : (
                <div ref={chatRef} className="flex flex-col pt-16 px-16 ltr:pl-56 rtl:pr-56 pb-40" style={divstyle} id="scrollableDiv">
                    <div className="flex flex-col flex-1 items-center justify-center">
                        <Icon className="text-128" color="disabled">
                            chat
                        </Icon>
                        {t("startChat")}
                    </div>
                </div>
            )}
            <Paper
                square
                component="form"
                onSubmit={onMessageSubmit}
                className="absolute border-t-1 bottom-0 right-0 left-0 py-0 px-16"
                sx={{
                    backgroundColor: (theme) =>
                        theme.palette.mode === 'light'
                            ? lighten(theme.palette.background.default, 0.4)
                            : lighten(theme.palette.background.default, 0.02),
                }}
            >
                <div className="flex items-center relative">
                    <IconButton className="" type="submit" size="large">
                        <FuseSvgIcon className="text-24" color="action">
                            heroicons-outline:emoji-happy
                        </FuseSvgIcon>
                    </IconButton>

                    {/* <IconButton className="" type="submit" size="large">
                        <FuseSvgIcon className="text-24" color="action">
                            heroicons-outline:paper-clip
                        </FuseSvgIcon>
                    </IconButton> */}
                    <Tooltip title="Attachments" placement="bottom">

                        <label htmlFor="button-file">
                            <input
                                className="hidden"
                                id="button-file"
                                type="file"
                                ref={fileUpload}
                                disabled={inputDisable}
                                accept="audio/*,image/*"
                                onChange={(e) => onFileChange(e)}
                            />
                            <IconButton className="w-32 h-32 mx-4 p-0" component="span" size="large">
                                <FuseSvgIcon className="text-48" size={24} color="action">material-outline:attach_file</FuseSvgIcon>
                            </IconButton>
                        </label>
                    </Tooltip>
                    <div id="editor" className="App w-full text-black !important">
                        {/* <CKEditor
                            editor={ClassicEditor}
                            data={messageText}
                            ref={ckEditorRef}
                            onReady={(editor) => {
                                // editor.editing.view.focus();
                                editor.ui.getEditableElement("main").editor = editor;
                                // You can store the "editor" and use when it is needed.
                            }}
                            onChange={(event, editor) => {
                                const data = editor.getData();
                                onInputChange
                                setMessageText(data);
                            }}
                            config={{ placeholder: "Type a new message" }}
                        /> */}
                        <InputBase
                            ref={ckEditorRef}
                            autoFocus={false}
                            id="message-input"
                            className="flex-1 flex grow shrink-0 h-44 mx-8 px-16 border-2 rounded-full"
                            placeholder="Type your message"
                            onChange={onInputChange}
                            value={messageText}
                            disabled={inputDisable}
                            sx={{ backgroundColor: 'background.paper' }}
                        />
                    </div>
                    <IconButton className="" type="submit" size="large">
                        <FuseSvgIcon className="rotate-90" color="action">
                            heroicons-outline:paper-airplane
                        </FuseSvgIcon>
                    </IconButton>
                </div>
            </Paper>
        </div>
    );
}

export default BroadcastMessages;

