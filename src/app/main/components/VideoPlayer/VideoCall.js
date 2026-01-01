import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AgoraRTC from 'agora-rtc-sdk-ng';
import {
    Grid, Card, CardContent, AppBar, Typography, Backdrop, Tabs,
    Tab, ButtonGroup, Button, List, Icon,
} from "@mui/material";
import CallEndIcon from '@mui/icons-material/CallEnd';
import history from '@history';
import "./VideoCall.css";
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';
import VideoCameraFrontOutlinedIcon from '@mui/icons-material/VideoCameraFrontOutlined';
import VideocamOffOutlinedIcon from '@mui/icons-material/VideocamOffOutlined';
import SelectedVideoCallData from './SelectedVideoCallData/SelectedVideoCallData';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import Avatar from '@mui/material/Avatar';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../../SharedComponents/ErrorPage/ErrorPage';

const VideoCall = ({ appId, channel, token, dialogClose, isDialog, uid, selectedCallData, user }) => {
    const [client] = useState(() => AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' }));
    const [localTracks, setLocalTracks] = useState({ videoTrack: null, audioTrack: null });
    const [remoteUsers, setRemoteUsers] = useState({});
    const [isCameraOn, setIsCameraOn] = useState(true);
    const [isMuted, setIsMuted] = useState(false);

    const navbarTheme = useSelector(selectNavbarTheme);

    const avatarEndCall = {
        backgroundColor: 'red',
        color: 'white',
    }


    useEffect(() => {
        const initAgora = async () => {
            client.on('user-published', handleUserPublished);
            client.on('user-unpublished', handleUserUnpublished);
            client.on('user-left', handleUserLeft);
            client.on('user-info-updated', handleUserInfoUpdated);

            await client.join(appId, channel, token, null);

            const [audioTrack, videoTrack] = await Promise.all([
                AgoraRTC.createMicrophoneAudioTrack(),
                AgoraRTC.createCameraVideoTrack()
            ]);

            setLocalTracks({ audioTrack, videoTrack });
            await client.publish([audioTrack, videoTrack]);
            videoTrack.play('local-video');
        };

        initAgora();

        return () => {
            client.leave();
            localTracks.videoTrack?.stop();
            localTracks.videoTrack?.close();
            localTracks.audioTrack?.stop();
            localTracks.audioTrack?.close();
        };
    }, [client]);

    const handleUserPublished = async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        setRemoteUsers(prevUsers => ({
            ...prevUsers,
            [user.uid]: {
                ...user,
                audioMuted: mediaType === 'audio' ? !user.hasAudio : undefined,
                videoOff: mediaType === 'video' ? !user.hasVideo : undefined
            }
        }));

        if (mediaType === 'video') {
            user.videoTrack.play(`remote-video-${user.uid}`);
        }
        if (mediaType === 'audio') {
            user.audioTrack.play();
        }
    };

    const handleUserUnpublished = (user, mediaType) => {
        if (mediaType === 'video') {
            setRemoteUsers(prevUsers => {
                const { [user.uid]: _, ...rest } = prevUsers;
                return rest;
            });
        }
        if (mediaType === 'audio') {
            // Stop playing audio (if necessary)
        }
    };

    const handleUserLeft = (user) => {
        setRemoteUsers(prevUsers => {
            const { [user.uid]: _, ...rest } = prevUsers;
            return rest;
        });
    };


    const toggleMic = async () => {
        if (localTracks.audioTrack) {
            const enabled = localTracks.audioTrack.enabled;
            await localTracks.audioTrack.setEnabled(!enabled);
            setIsMuted(enabled);
        }
    };

    const toggleCamera = async () => {
        // if (localTracks.videoTrack) {
        //     const enabled = localTracks.videoTrack.enabled;
        //     localTracks.videoTrack.setEnabled(!enabled);
        //     localTracks.videoTrack.play('local-video');
        //     setIsCameraOn(!enabled);
        // }

        if (localTracks.videoTrack) {
            if (isCameraOn) {
                localTracks.videoTrack.stop();
                await localTracks.videoTrack.setEnabled(false);
            } else {
                await localTracks.videoTrack.setEnabled(true);
                localTracks.videoTrack.play('local-video');
            }
            setIsCameraOn(!isCameraOn);
        }
    };

    const handleLeave = async () => {
        if (localTracks.videoTrack) {
            localTracks.videoTrack.stop();
            localTracks.videoTrack.close();
        }
        if (localTracks.audioTrack) {
            localTracks.audioTrack.stop();
            localTracks.audioTrack.close();
        }
        await client.leave();
        setRemoteUsers([]);
        dialogClose()
    };

    const handleUserInfoUpdated = (uid, msg) => {
        if (msg === "mute-audio") {
            setRemoteUsers(prevUsers => ({
                ...prevUsers,
                [uid]: {
                    ...prevUsers[uid],
                    audioMuted: msg === "mute-audio" ? true : false,
                }
            }));
        }
        if (msg === "mute-video") {
            setRemoteUsers(prevUsers => ({
                ...prevUsers,
                [uid]: {
                    ...prevUsers[uid],
                    videoOff: msg === "mute-video" ? true : false
                }
            }));
        }

    };

    const renderVideoStreams = () => {
        const userCount = Object.keys(remoteUsers).length + 1;
        const gridClass = `grid-${userCount}`;

        return (
            <div className={`video-grid ${gridClass}`}>
                <div id="local-video" className="video-container">
                    {!isCameraOn &&
                        <div className='imageDiv'>
                            <FuseSvgIcon className="text-48" size={200} color="white">material-solid:videocam_off</FuseSvgIcon>
                            {/* {user.data.profilePic ? (
                                <Avatar className="md:mx-4" alt="user photo" style={{ width: "250px", height: "250px" }} src={user.data.profilePic} />
                            ) : (
                                <Avatar className="md:mx-4" style={{ width: "250px", height: "250px" }}>{user.data.displayName[0]}</Avatar>
                            )} */}
                        </div>
                    }
                </div>

                {Object.keys(remoteUsers).map(uid => (
                    <>
                        <div key={uid} id={`remote-video-${uid}`} className="video-container">
                            {remoteUsers[uid].videoOff === true &&
                                <div className='imageDiv'>
                                    <FuseSvgIcon className="text-48 active" size={200} color="white">material-solid:videocam_off</FuseSvgIcon>
                                </div>
                            }

                            {remoteUsers[uid].audioMuted &&
                                <Avatar className='audio-indicator' style={{ background: "black" }}>
                                    <MicOffIcon
                                        color="primary"
                                        style={{ color: "white" }}
                                        variant="contained"
                                        className="m-4"
                                    />
                                </Avatar>
                            }
                        </div>

                    </>
                ))}

            </div>
        );
    };

    return (
        <div>
            <Grid container spacing={1} >
                <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectedVideoCallData" />}
                        onReset={() => { }}>
                        <SelectedVideoCallData
                            value={selectedCallData}
                        ></SelectedVideoCallData>
                    </ErrorBoundary>
                </Grid>
                <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <IconButton aria-label="endcall" color="primary" className="pr-10" style={{ float: "right" }}>
                        <Avatar style={avatarEndCall}>
                            <CallEndIcon
                                style={{ color: "white" }}
                                onClick={() => handleLeave()}
                                color="primary"
                                variant="contained"
                                className="m-4 whitespace-nowrap"
                            />
                        </Avatar>
                    </IconButton>
                </Grid>
            </Grid>

            {renderVideoStreams()}

            <div className="controls">
                <IconButton aria-label="camera" color="primary" className="pr-10">
                    <Avatar style={{ background: "#4f46e5" }}>
                        {isCameraOn ?
                            <VideocamOutlinedIcon
                                onClick={toggleCamera}
                                color="primary"
                                style={{ color: "white" }}
                                variant="contained"
                                className="m-4"
                            />

                            :
                            <VideocamOffOutlinedIcon
                                onClick={toggleCamera}
                                color="primary"
                                style={{ color: "white" }}
                                variant="contained"
                                className="m-4"
                            />
                        }
                    </Avatar>
                </IconButton>


                <IconButton aria-label="mic" color="primary" className="pr-10">
                    <Avatar style={{ background: "black" }}>
                        {!isMuted ?
                            <MicIcon
                                onClick={toggleMic}
                                color="primary"
                                style={{ color: "white" }}
                                variant="contained"
                                className="m-4"
                            />

                            :
                            <MicOffIcon
                                onClick={toggleMic}
                                color="primary"
                                style={{ color: "white" }}
                                variant="contained"
                                className="m-4"
                            />
                        }
                    </Avatar>
                </IconButton>

                <IconButton aria-label="endcall" color="primary" className="pr-10">
                    <Avatar style={avatarEndCall}>
                        <CallEndIcon
                            style={{ color: "white" }}
                            onClick={() => handleLeave()}
                            color="primary"
                            variant="contained"
                            className="m-4 whitespace-nowrap"
                        />
                    </Avatar>
                </IconButton>
            </div>
        </div>
    );
};

export default VideoCall;
