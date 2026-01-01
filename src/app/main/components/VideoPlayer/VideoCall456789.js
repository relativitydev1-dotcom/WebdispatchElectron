import React, { useEffect, useState } from 'react';
import AgoraRTC from 'agora-rtc-sdk-ng';
import {
    Grid, Card, CardContent, AppBar, Typography, Backdrop, Tabs,
    Tab, ButtonGroup, Button, List, Icon,
} from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import CallEndIcon from '@mui/icons-material/CallEnd';
import Stack from '@mui/material/Stack';
import CallIcon from '@mui/icons-material/Call';
import history from '@history';
import VolumeMuteIcon from '@mui/icons-material/VolumeMute';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import VideocamIcon from '@mui/icons-material/Videocam';
import "./VideoCall.css";
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import MicIcon from '@mui/icons-material/Mic';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';
import VideoCameraFrontOutlinedIcon from '@mui/icons-material/VideoCameraFrontOutlined';
import VideocamOffOutlinedIcon from '@mui/icons-material/VideocamOffOutlined';

const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

const VideoCall = ({ appId, channel, token, dialogClose }) => {
    const [localTracks, setLocalTracks] = useState({ videoTrack: null, audioTrack: null });
    const [remoteUsers, setRemoteUsers] = useState({});
    const [localUid, setLocalUid] = useState(null);
    const [displayedUid, setDisplayedUid] = useState(null);

    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOn, setIsCameraOn] = useState(true);

    useEffect(() => {
        const init = async () => {
            client.on('user-published', handleUserPublished);
            client.on('user-unpublished', handleUserUnpublished);

            const uid = await client.join(appId, channel, token || null, null);
            setLocalUid(uid);

            const [microphoneTrack, cameraTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
            setLocalTracks({ videoTrack: cameraTrack, audioTrack: microphoneTrack });

            await client.publish([microphoneTrack, cameraTrack]);

            cameraTrack.play('local-stream');
        };

        init();

        return () => {
            localTracks.videoTrack && localTracks.videoTrack.stop();
            localTracks.videoTrack && localTracks.videoTrack.close();
            localTracks.audioTrack && localTracks.audioTrack.stop();
            localTracks.audioTrack && localTracks.audioTrack.close();
            client.leave();
        };
    }, [appId, channel, token]);

    const joinCall = () => {
        const init = async () => {
            client.on('user-published', handleUserPublished);
            client.on('user-unpublished', handleUserUnpublished);

            const uid = await client.join(appId, channel, token || null, null);
            setLocalUid(uid);

            const [microphoneTrack, cameraTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
            setLocalTracks({ videoTrack: cameraTrack, audioTrack: microphoneTrack });

            await client.publish([microphoneTrack, cameraTrack]);

            cameraTrack.play('local-stream');
        };

        init();

        return () => {
            localTracks.videoTrack && localTracks.videoTrack.stop();
            localTracks.videoTrack && localTracks.videoTrack.close();
            localTracks.audioTrack && localTracks.audioTrack.stop();
            localTracks.audioTrack && localTracks.audioTrack.close();
            client.leave();
        };
    }

    const handleUserPublished = async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        if (mediaType === 'video') {
            const remoteVideoTrack = user.videoTrack;
            setRemoteUsers((prevUsers) => ({
                ...prevUsers,
                [user.uid]: { ...user, videoTrack: remoteVideoTrack },
            }));
            if (!displayedUid) {
                setDisplayedUid(user.uid);
                remoteVideoTrack.play(`remote-${user.uid}`);
            }
        }
        if (mediaType === 'audio') {
            user.audioTrack.play();
        }
    };

    const handleUserUnpublished = (user) => {
        const videoContainer = document.getElementById(`remote-${user.uid}`);
        if (videoContainer) {
            videoContainer.remove();
        }
        setRemoteUsers((prevUsers) => {
            const { [user.uid]: _, ...rest } = prevUsers;
            return rest;
        });
        if (displayedUid === user.uid) {
            setDisplayedUid(null);
        }
    };

    const handleLeave = async (uid) => {
        if (uid === localUid) {
            localTracks.videoTrack && localTracks.videoTrack.stop();
            localTracks.videoTrack && localTracks.videoTrack.close();
            localTracks.audioTrack && localTracks.audioTrack.stop();
            localTracks.audioTrack && localTracks.audioTrack.close();
            await client.leave();
            setRemoteUsers({});
            setLocalTracks({ videoTrack: null, audioTrack: null });
            setLocalUid(null);
        } else {
            const remoteUser = remoteUsers[uid];
            if (remoteUser) {
                remoteUser.videoTrack && remoteUser.videoTrack.stop();
                remoteUser.videoTrack && remoteUser.videoTrack.close();
                remoteUser.audioTrack && remoteUser.audioTrack.stop();
                remoteUser.audioTrack && remoteUser.audioTrack.close();
                await client.unsubscribe(remoteUser);
                setRemoteUsers((prevUsers) => {
                    const { [uid]: _, ...rest } = prevUsers;
                    return rest;
                });
                const videoContainer = document.getElementById(`remote-${uid}`);
                if (videoContainer) {
                    videoContainer.remove();
                }
                if (displayedUid === uid) {
                    setDisplayedUid(null);
                }
            }
        }
        dialogClose();
        //history.push('/mobileDispatchNew')
    };

    const handleDisplayUser = (uid) => {
        if (displayedUid) {
            const previousUser = remoteUsers[displayedUid];
            previousUser.videoTrack && previousUser.videoTrack.stop();
        }
        setDisplayedUid(uid);
        const newUser = remoteUsers[uid];
        if (newUser) {
            newUser.videoTrack.play(`remote-${uid}`);
        }
    };

    const toggleMute = () => {
        if (isMuted) {
            localTracks.audioTrack.setEnabled(true);
        } else {
            localTracks.audioTrack.setEnabled(false);
        }
        setIsMuted(!isMuted);
    };

    const toggleCamera = () => {
        if (isCameraOn) {
            localTracks.videoTrack.setEnabled(false);
        } else {
            localTracks.videoTrack.setEnabled(true);
        }
        setIsCameraOn(!isCameraOn);
    };

    const renderVideoStreams = () => {
        const userCount = Object.keys(remoteUsers).length + 1; // +1 for the local user
        const gridClass = `grid-${userCount}`;

        return (
            <div className={`video-grid ${gridClass}`}>
                <div id="local-stream" className="video-container"></div>
                {Object.keys(remoteUsers).map((uid) => (
                    <div key={uid} >
                        <div id={`remote-${uid}`} className="video-container"></div>
                        {/* <button onClick={() => handleLeave(uid)}>Remove User {uid}</button> */}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div>
            {renderVideoStreams()}
            <div className="controls">
                <Button startIcon={<CallEndIcon />}
                    onClick={() => handleLeave(localUid)}
                    color="primary"
                    style={{ background: "red" }}
                    variant="contained"
                    className="m-4"
                >
                    End Call
                </Button>
                .

                {isCameraOn &&

                    <Button startIcon={<VideocamOutlinedIcon />}
                        onClick={toggleCamera}
                        color="primary"
                        style={{ background: "#4f46e5" }}
                        variant="contained"
                        className="m-4"
                    >
                        Turn off camera
                    </Button>
                }
                {!isCameraOn &&
                    <Button startIcon={<VideocamOffOutlinedIcon />}
                        onClick={toggleCamera}
                        color="primary"
                        style={{ background: "black" }}
                        variant="contained"
                        className="m-4"
                    >
                        Turn on camera
                    </Button>
                }



                <button onClick={toggleMute}>{isMuted ? 'Unmute' : 'Mute'}</button>
                {/* <button onClick={toggleCamera}>{isCameraOn ? 'Turn Camera Off' : 'Turn Camera On'}</button>
                    <button onClick={handleLeave}>Leave Call</button> */}
            </div>

            {/* {localUid !== null &&
                    <Button startIcon={<CallEndIcon />}
                        onClick={() => handleLeave(localUid)}
                        color="primary"
                        style={{ background: "red" }}
                        variant="contained"
                        className="m-4"
                    >
                        End Call
                    </Button>
                } */}

        </div>
    );
};

export default VideoCall;
