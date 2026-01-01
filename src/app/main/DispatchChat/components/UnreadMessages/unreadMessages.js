import Icon from "@mui/material/Icon";
import Typography from "@mui/material/Typography";
import clsx from "clsx";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { styled, lighten, alpha } from "@mui/material/styles";
import format from 'date-fns/format';
import { getIcon } from "src/app/main/utils/utils";
import "./unreadMessages.css"
import Avatar from "@mui/material/Avatar";
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import moment from 'moment/moment';
import { useTranslation } from 'react-i18next';
import ChatImgaeDisplay from "../Chat/ChatImgaeDisplay/ChatImgaeDisplay";
import ChatAudioPlayer from "../Chat/ChatAudioPlayer/ChatAudioPlayer";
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

function unreadMessages(props) {
    const { t } = useTranslation('languageConfig');
    const chatRef = useRef(null);
    const unreadMessage = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.unreadMessage);
    const unreadMessageFlag = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.unreadMessageFlag);

    useEffect(() => {
        scrollToBottom();
    }, [props, unreadMessageFlag]);

    useEffect(() => {
    }, [props, unreadMessage]);

    const showSelectedUser = (user, flag) => {
        if (user.groupName == "" && !user.channel.includes("Broadcast")) {
            props.userDetails(user, flag);
        } else if (!user.channel.includes("Broadcast")) {
            props.groupDetails(user, flag);
        }
        // props.departmentDetails(group, flag);
    };

    function scrollToBottom() {
        if (chatRef.current !== null) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight;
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

    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.isloading);
    const [loading, setLoading] = useState();

    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);

    return (
        <div className={clsx('flex flex-1 z-10 flex-col relative')}>
            {loading && < CircularProgressLoader loading={loading} />}
            {unreadMessage.length > 0 ? (
                <div className="flex flex-col pt-16 px-16 ltr:pl-56 rtl:pr-56 pb-40"
                    style={divstyle} ref={chatRef} id="scrollableDiv">
                    {unreadMessage.map((item, i) => {
                        const chipDetails = getChipDetails(item.CreatedAt);
                        return (
                            <StyledMessageRow
                                onClick={() => showSelectedUser(item, false)}
                                className={clsx(
                                    'flex flex-col grow-0 shrink-0 items-start justify-end relative px-16 pb-4 selectUnreadMessageCls',
                                    { me: item.sendFrom.trim() }
                                    && "pb-24"
                                )}
                            >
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
                                    {/* <div className="leading-tight whitespace-pre-wrap">{item.message.text}</div> */}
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
                        )
                    })}
                </div>
            ) :
                (
                    <div ref={chatRef} className="flex flex-col pt-16 px-16 ltr:pl-56 rtl:pr-56 pb-40" style={divstyle} id="scrollableDiv">
                        <div className="flex flex-col flex-1 items-center justify-center">
                            <Icon className="text-128" color="disabled">
                                chat
                            </Icon>
                            {t("noMessage")}
                        </div>
                    </div>
                )}
        </div>
    );
}

export default unreadMessages;

