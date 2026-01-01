import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import clsx from 'clsx';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import NavLinkAdapter from '@fuse/core/NavLinkAdapter';
import formatDistanceToNow from 'date-fns/formatDistanceToNow';
import Avatar from '@mui/material/Avatar';
import { getIcon } from "src/app/main/utils/utils";
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { setLoginName, setChatID } from "../../../main/store/dispatchChatSlice"
import { useState } from 'react';

function NotificationCard(props) {
  const { item, className, result, name, index } = props;
  const variant = item?.variant || '';
  const dispatch = useDispatch();
  const chatNotification = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.chatNotification);
  const handleClose = () => {
    if (props.onClose) {
      props.onClose(index);
    }
  };

  function onClickSetLoginName(LoginName, chatID) {
    if (LoginName !== '' && chatID == undefined) {
      dispatch(setLoginName(LoginName));
    }
    else if (LoginName !== '' && chatID !== '') {
      dispatch(setChatID(chatID.split("-")));
      // setData(chatID.split("-"))
    }
  }

  return (
    <Card
      className={clsx(
        'flex items-center relative w-full rounded-16 p-20 min-h-64 shadow space-x-8',
        variant === 'success' && 'bg-green-600 text-white',
        variant === 'info' && 'bg-blue-700 text-white',
        variant === 'error' && 'bg-red-600 text-white',
        variant === 'warning' && 'bg-orange-600 text-white',
        className
      )}
      elevation={0}
      // component={item.useRouter ? NavLinkAdapter : 'div'}
      // to={item.link || ''}
      // role={item.link && 'button'}
      role="button" onClick={() => onClickSetLoginName(name.name, name.chatID)}
      component={Link} to="apps/dispatchChat"
    >
      {name && name.chatID == undefined && (
        <Avatar
          src={getIcon('defaultuser')}
          className="shrink-0 w-32 h-32 mr-12 rounded-full overflow-hidden object-cover object-center"
        >
        </Avatar>
      )}
      {name.chatID !== undefined && (
        <Avatar
          src={getIcon('defaultgroupuser')}
          className="shrink-0 w-32 h-32 mr-12 rounded-full overflow-hidden object-cover object-center"
        >
        </Avatar>
      )}
      <div className="flex flex-col flex-auto">
        {name.chatID !== '' && <Typography className="font-extrabold" >{name.chatID}</Typography>}
        {name && <Typography className="font-semibold line-clamp-1" color='primary'>{name.name}</Typography>}
        {/* {name && <Typography className="line-clamp-1">{name.messages}</Typography>} */}
        {name &&
          <div className="leading-tight whitespace-pre-wrap" dangerouslySetInnerHTML={{
            __html: name.messages.replace(
              /(<? *script)/gi,
              "illegalscript"
            ),
          }}></div>
        }
      </div>
      <IconButton
        disableRipple
        className="top-0 right-0 absolute p-8"
        color="inherit"
        size="small"
        onClick={handleClose}
      >
        <FuseSvgIcon size={12} className="opacity-75" color="inherit">
          heroicons-solid:x
        </FuseSvgIcon>
      </IconButton>

    </Card>
  );
}

export default NotificationCard;
