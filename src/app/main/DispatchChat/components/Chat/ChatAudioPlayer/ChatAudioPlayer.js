import ReactAudioPlayer from 'react-audio-player';
import "./ChatAudioPlayer.css"


function ChatAudioPlayer(props) {
    return (
        <>
            {props.item.attachmentType === "audio" &&
                <ReactAudioPlayer
                    src={props.item.attachmentUrl}
                    controls
                    width='40%'
                    height='40%'
                />
            }
        </>
    );
}

export default ChatAudioPlayer;
