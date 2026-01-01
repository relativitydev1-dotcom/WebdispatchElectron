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
import MicOffIcon from '@mui/icons-material/MicOff';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';
import VideoCameraFrontOutlinedIcon from '@mui/icons-material/VideoCameraFrontOutlined';
import VideocamOffOutlinedIcon from '@mui/icons-material/VideocamOffOutlined';
import SelectedVideoCallData from './SelectedVideoCallData/SelectedVideoCallData';
import CameraOffImage from '../../mapIcon/CameraOff3.png';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

//const cameraIcon = require('../mapIcon/PoliceUnitIcon.svg');

const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

const VideoCallTest = ({ appId, channel, token, dialogClose, isDialog, uid, selectedCallData }) => {
    const [localVideoTrack, setLocalVideoTrack] = useState(null);
    const [localAudioTrack, setLocalAudioTrack] = useState(null);
    const [remoteUsers, setRemoteUsers] = useState([]);
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOn, setIsCameraOn] = useState(true);

    useEffect(() => {
        const init = async () => {
            client.on('user-published', handleUserPublished);
            client.on('user-unpublished', handleUserUnpublished);
            client.on('remote-video-state-changed', handleRemoteVideoStateChanged);
            client.on('user-info-updated', handleUserInfoUpdated);

            await client.join(appId, channel, token || null, uid);

            //const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();

            const videoTrack = await AgoraRTC.createCameraVideoTrack();
            const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
            setLocalVideoTrack(videoTrack);
            setLocalAudioTrack(audioTrack);
            //setLocalAudioTrack(audioTrack);
            //setLocalVideoTrack(videoTrack);

            await client.publish([audioTrack, videoTrack]);
            videoTrack.play('local-stream');
        };

        init();

        return () => {
            if (localVideoTrack) {
                localVideoTrack.stop();
                localVideoTrack.close();
            }
            if (localAudioTrack) {
                localAudioTrack.stop();
                localAudioTrack.close();
            }
            client.leave();
        };
    }, [appId, channel, token]);

    const handleUserPublished = async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        if (mediaType === 'video') {
            const remoteVideoTrack = user.videoTrack;
            setRemoteUsers((prevUsers) => [...prevUsers, user]);
            remoteVideoTrack.play(`remote-${user.uid}`);
        }
        if (mediaType === 'audio') {
            user.audioTrack.play();
        }
    };

    const handleUserUnpublished = (user) => {
        setRemoteUsers((prevUsers) => prevUsers.filter((u) => u.uid !== user.uid));
    };

    const toggleMute = () => {
        if (localAudioTrack) {
            localAudioTrack.stop();
            localAudioTrack.close();
            setLocalAudioTrack(null);
            setIsMuted(!isMuted);
        }
        // if (isMuted) {
        //     localAudioTrack.setEnabled(true);
        // } else {
        //     localAudioTrack.setEnabled(false);
        //     //localVideoTrack.setEnabled(false);
        //     //localVideoTrack.setEnabled(true);
        // }
        // setIsMuted(!isMuted);
    };


    const toggleCamera = () => {
        if (localVideoTrack) {
            if (isCameraOn) {
                localVideoTrack.stop();
                localVideoTrack.setEnabled(false);
            } else {
                localVideoTrack.setEnabled(true);
                localVideoTrack.play('local-stream');
            }
            setIsCameraOn(!isCameraOn);
        }
    };

    const handleLeave = async () => {
        if (localVideoTrack) {
            localVideoTrack.stop();
            localVideoTrack.close();
        }
        if (localAudioTrack) {
            localAudioTrack.stop();
            localAudioTrack.close();
        }
        await client.leave();
        setRemoteUsers([]);
        dialogClose()
    };

    const handleRemoteVideoStateChanged = (uid, state, reason) => {
        //alert(uid)
        //console.log(`Remote video state changed for user ${uid}: ${state}, ${reason}`);
        // Implement any additional logic you want to handle when remote video state changes
    };


    const handleUserInfoUpdated = (uid, msg) => {
        //console.log(`User info updated for user ${uid}: ${msg}`);
        // Implement any additional logic you want to handle when user info is updated
    };


    const renderVideoStreams = () => {
        const userCount = remoteUsers.length + 1;
        const gridClass = `grid-${userCount}`;

        return (
            <div className={`video-grid ${gridClass}`}>
                <div id="local-stream" className="video-container">
                    {!isCameraOn && <p className='imagePragraph'>
                        <FuseSvgIcon className="text-48" size={200} color="white">material-solid:videocam_off</FuseSvgIcon>
                        {/* <img src={CameraOffImage} alt="Camera Off" /> */}
                    </p>}
                </div>
                {
                    remoteUsers.map((user) => (
                        <div key={user.uid} id={`remote-${user.uid}`} className="video-container"></div>
                    ))
                }
            </div>
        );
    };



    return (
        <div>
            <Grid container spacing={1} >
                <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <SelectedVideoCallData
                        value={selectedCallData}
                    ></SelectedVideoCallData>
                </Grid>
                <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <Button startIcon={<CallEndIcon />}
                        onClick={() => handleLeave()}
                        color="primary"
                        style={{ background: "red", float: "right" }}
                        variant="contained"
                        className="m-4"
                    >
                        End Call
                    </Button>
                </Grid>
            </Grid>


            {renderVideoStreams()}
            <div className="controls">



                {isCameraOn ?

                    <Button startIcon={<VideocamOutlinedIcon />}
                        onClick={toggleCamera}
                        color="primary"
                        style={{ background: "#4f46e5" }}
                        variant="contained"
                        className="m-4"
                    >
                        Camera
                    </Button>
                    : <Button startIcon={<VideocamOffOutlinedIcon />}
                        onClick={toggleCamera}
                        color="primary"
                        style={{ background: "black" }}
                        variant="contained"
                        className="m-4"
                    >
                        Camera
                    </Button>
                }

                {!isMuted ?

                    <Button startIcon={<MicIcon />}
                        onClick={toggleMute}
                        color="primary"
                        style={{ background: "#4f46e5" }}
                        variant="contained"
                        className="m-4"
                    >
                        Mic
                    </Button>
                    : <Button startIcon={<MicOffIcon />}
                        onClick={toggleMute}
                        color="primary"
                        style={{ background: "black" }}
                        variant="contained"
                        className="m-4"
                    >
                        Mic
                    </Button>
                }


                {/* <Stack direction="column" alignItems="center" spacing={1}>
                    <Tooltip title="Pin Call" placement="bottom">
                        <IconButton onClick={toggleCamera} className="pr-5 videoIconButton">
                            {isCameraOn ? <VideocamOutlinedIcon /> : <VideocamOffOutlinedIcon />}
                        </IconButton>
                    </Tooltip>
                    <Typography variant="body1" className='iconbottomText'>Camera</Typography>
                </Stack> */}

                <Button startIcon={<CallEndIcon />}
                    onClick={() => handleLeave()}
                    color="primary"
                    style={{ background: "red" }}
                    variant="contained"
                    className="m-4"
                >
                    End Call
                </Button>
                {/* <button onClick={toggleMute}>{isMuted ? 'Unmute' : 'Mute'}</button> */}
                {/* <button onClick={toggleCamera}>{isCameraOn ? 'Turn Camera Off' : 'Turn Camera On'}</button>
                <button onClick={handleLeave}>Leave Call</button> */}
            </div>
        </div >
    );
};

export default VideoCallTest;
