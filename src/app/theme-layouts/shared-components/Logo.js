import { Tooltip } from "@mui/material";
import { styled } from "@mui/material/styles";
import Typography from "@mui/material/Typography";
import { useSelector, useDispatch } from 'react-redux';

const Root = styled("div")(({ theme }) => ({
  "& > .logo-icon": {
    transition: theme.transitions.create(["width", "height"], {
      duration: theme.transitions.duration.shortest,
      easing: theme.transitions.easing.easeInOut,
    }),
  },
  "& > .badge, & > .logo-text": {
    transition: theme.transitions.create("opacity", {
      duration: theme.transitions.duration.shortest,
      easing: theme.transitions.easing.easeInOut,
    }),
  },
}));

function Logo() {

  let defaultAgencyName = localStorage.getItem('defaultAgencyName');

  return (
    <Root className="flex items-center">
      <img
        className="logo-icon w-24 h-24"
        src="assets/images/logo/fuse.svg"
        alt="logo"
      />
      <Tooltip title={`${defaultAgencyName}: ${process.env.REACT_APP_SERVER}`} placement="bottom">

        <Typography
          className="mx-10 logotext"
          color="inherit" style={{ 'font-size': '14px' }}
        >
          {defaultAgencyName}
        </Typography>
      </Tooltip>

    </Root>
  );
}

export default Logo;
