import Typography from '@mui/material/Typography';
import './ChatFirstScreen.css'
import Icon from "@mui/material/Icon";
import Paper from "@mui/material/Paper";
import { useTranslation } from 'react-i18next';

const ChatFirstScreen = () => {
  const { t } = useTranslation('languageConfig');

  return (
    <div className="flex flex-col flex-1 items-center justify-center w-full p-24">
      <Paper className="rounded-full  md:p-64 shadow-xl">
        <Icon
          className="block text-64 md:text-128"
          color="secondary"
        >
          chat
        </Icon>
      </Paper>
      <Typography
        variant="h6"
        className="mt-24 mb-12 text-32 font-700"
      >
        {t("chatApp")}
      </Typography>
      <Typography
        className="hidden md:flex px-16 pb-24 text-16 text-center"
        color="textSecondary"
      >
        {t("selectChatMsg")}
      </Typography>
    </div>
  );
};

export default ChatFirstScreen;
