import { styled } from '@mui/material/styles';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import _ from '@lodash';
import Statuses from './Statuses';
import { getIcon } from "src/app/main/utils/utils";
import { useTranslation } from 'react-i18next';

const StyledBadge = styled(Badge)(({ theme, ...props }) => ({
  width: 40,
  height: 40,
  fontSize: 50,
  '& .MuiAvatar-root': {
    fontSize: 'inherit',
    color: theme.palette.text.secondary,
    fontWeight: 600,
  },
  '& .MuiBadge-badge': {
    backgroundColor: props.statuscolor,
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    '&::after': {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      borderRadius: '50%',
      content: '""',
    },
  },
}));

function ContactAvatar({ contact, className, users, profilePic }) {
  const { t } = useTranslation('languageConfig');
  const status = _.find(Statuses, { value: contact });

  return (
    <StyledBadge
      className={className}
      overlap="circular"
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      variant="dot"
      statuscolor={status?.color}
      title={t(status?.title)}
    >
      <Avatar src={(profilePic === undefined || profilePic === null) ? getIcon('defaultuser') : profilePic} alt={users.userName}>
        {users.userName}
      </Avatar>
    </StyledBadge>
  );
}

export default ContactAvatar;
