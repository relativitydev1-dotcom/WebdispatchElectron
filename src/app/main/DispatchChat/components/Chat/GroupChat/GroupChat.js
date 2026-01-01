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
import "./GroupChat.css"
import { getIcon } from "src/app/main/utils/utils";
import Avatar from "@mui/material/Avatar";
import Divider from '@mui/material/Divider';
import moment from 'moment/moment';
import Chip from '@mui/material/Chip';
import { useTranslation } from 'react-i18next';
import { saveChatHistories, setDisableInput } from "src/app/main/store/dispatchChatSlice";
import Tooltip from "@mui/material/Tooltip";
import ChatImgaeDisplay from "../ChatImgaeDisplay/ChatImgaeDisplay";
import ChatAudioPlayer from "../ChatAudioPlayer/ChatAudioPlayer";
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
function GroupChat(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const chatList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.chatList);
    const SetGroupChatData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.SetGroupChatData);
    const chatRef = useRef(null);
    const fileUpload = useRef(null);
    const ckEditorRef = useRef(null);
    const [messageText, setMessageText] = useState('');
    var channels = [];
    channels.push(props.selectedchannel);
    let chatkey = Date.now().toString(36) + Math.random().toString(36).substring(2);
    let data = {
        message: messageText,
        sendTo: props.data.sendTo,
        sendFrom: props.data.sendFrom,
        senderName: props.data.senderName,
        agencyName: props.data.agencyName,
        groupName: props.data.groupName,
        channel: props.data.channel,
        CreatedAt: new Date(),
        chatkey: chatkey,
        senderId: props.data.senderId,
        agencyCode: props.data.agencyCode,
        filedata: null
    }

    const disableInput = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.disableInput);
    const [inputDisable, setInputDisable] = useState(false);

    useEffect(() => {
        setInputDisable(disableInput);
    }, [disableInput]);

    const sendMessage = (message, filedata) => {
        dispatch(setDisableInput(true));
        let code = localStorage.getItem('agencyCode');
        data.Agency_Code = code;
        if (filedata == null) {
            if (message) {
                data.attachmentUrl = null;
                data.attachmentType = null;
                dispatch(saveChatHistories(data));
                scrollToBottom();
                setMessageText("");
            }
        }
        else {
            data.filedata = filedata;
            dispatch(saveChatHistories(data));
            scrollToBottom();
            setMessageText("");
        }
    };

    useEffect(() => {
        chat = chatList[props.selectedchannel];
        scrollToBottom();
    }, [SetGroupChatData, props]);

    function scrollToBottom() {
        // chatRef.current.scrollTop = chatRef.current.scrollHeight;
        if (chatRef.current !== null) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
    }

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
            {SetGroupChatData ? (
                <div ref={chatRef} className="flex flex-col pt-16 px-16 ltr:pl-56 rtl:pr-56 pb-40" style={divstyle} id="scrollableDiv">
                    {SetGroupChatData.map((item, i) => {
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
                                        i + 1 === SetGroupChatData.length && "pb-96"
                                    )}>
                                    {chipDetails !== null &&
                                        < div className="w-full">
                                            <Divider><Chip label={chipDetails} /></Divider>
                                        </div>
                                    }
                                    <div className="flex flex-cols max-w-full">
                                        <Avatar
                                            className="absolute ltr:left-0 rtl:right-0 m-0 -mx-32"
                                            src={getIcon('defaultuser')}
                                        >
                                        </Avatar>
                                    </div>

                                    <div className="flex relative items-center justify-center max-w-full">
                                        <Typography
                                            className="whitespace-nowrap font-bold"
                                            color="text.secondary"
                                        >
                                            {item.senderName}
                                        </Typography>
                                        <Typography
                                            className="pl-8 whitespace-nowrap"
                                            color="text.secondary"
                                        >
                                            {/* {formatDistanceToNow(new Date(item.timetoken / 10000), { addSuffix: true })} */}
                                            {moment(new Date(item.CreatedAt)).format('h:mm:ss a')}
                                        </Typography>
                                    </div>


                                    <div className="flex relative items-center justify-center max-w-full p-8">
                                        {/* <div className="leading-tight whitespace-pre-wrap">{item.message.text}</div> */}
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
                                        {item.channel.endsWith('Broadcast') ?
                                            <div className="leading-tight whitespace-pre-wrap pl-4 text-red" dangerouslySetInnerHTML={{
                                                __html: item.message.replace(
                                                    /(<? *script)/gi,
                                                    "illegalscript"
                                                ),
                                            }}></div>
                                            :
                                            <div className="leading-tight whitespace-pre-wrap pl-4" dangerouslySetInnerHTML={{
                                                __html: item.message.replace(
                                                    /(<? *script)/gi,
                                                    "illegalscript"
                                                ),
                                            }}></div>
                                        }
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
                        <InputBase
                            autoFocus={false}
                            id="message-input"
                            className="flex-1 flex grow shrink-0 h-44 mx-8 px-16 border-2 rounded-full"
                            placeholder="Type your message"
                            onChange={onInputChange}
                            value={messageText}
                            disabled={inputDisable}
                            sx={{ backgroundColor: 'background.paper' }}
                        />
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

export default GroupChat;

