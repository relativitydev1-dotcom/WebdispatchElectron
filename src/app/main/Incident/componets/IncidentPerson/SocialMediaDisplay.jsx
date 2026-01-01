import React, { useMemo } from "react";
import { Box, IconButton, Typography, Link } from "@mui/material";
import { makeStyles } from "@mui/styles";
import LanguageIcon from "@mui/icons-material/Language";
import { iconMap } from "src/app/main/utils/utils";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { useSelector } from "react-redux";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
  },
  row: {
    display: "flex",
    alignItems: "center",
    marginBottom: 2,
  },
  iconButton: {
    padding: 0,
    "&:hover": {
      backgroundColor: "rgba(0, 0, 0, 0.04)",
    },
  },
});

const SocialMediaDisplay = ({ socialMedia, list }) => {
  
  if (!Array.isArray(socialMedia) || socialMedia.length === 0) {
    return null;
  }

  const classes = useStyles();
  const navbarTheme = useSelector(selectNavbarTheme);


  // Memoize platform lookup map
  const platformMap = useMemo(() => {
    const map = {};
    list.forEach((p) => {
      map[p.name] = p;
    });
    return map;
  }, [list]);

  const getIconForPlatform = (platformName) => {
    const platform = platformMap[platformName];
    return platform ? iconMap[platform.icon] || LanguageIcon : LanguageIcon;
  };

  const getFullUrl = (platform, handle, customUrl) => {
    if (!platform || !handle) return "";
    const platformInfo = platformMap[platform];
    if (!platformInfo) return handle;
    return platform === "Other"
      ? handle.startsWith("http")
        ? handle
        : `https://${customUrl}/${handle}`
      : `${platformInfo.urlPrefix}${handle}`;
  };

  const handleLinkClick = (e, url) => {
    e.preventDefault();
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <Box className={classes.container}>
      {socialMedia.map(({ Platform, Handle, CustomUrl }, index) => {
        if (!Platform || !Handle) return null;

        const IconComponent = getIconForPlatform(Platform);
        const url = getFullUrl(Platform, Handle, CustomUrl);

        return (
          <Box key={`social-view-${index}`} className={classes.row}>
            <IconButton
              className={classes.iconButton}
              onClick={(e) => handleLinkClick(e, url)}
              color="primary"
              size="small">
              <IconComponent />
            </IconButton>
            <Typography variant="body2" className="callCaller" sx={{ ml: 1 }}>
              {Platform} :
              <Link
                href={url}
                onClick={(e) => handleLinkClick(e, url)}
                underline="hover"
                sx={{
                  color:
                    navbarTheme.palette.mode === "light" ? "black" : "#ccc",
                  ml: 0.5,
                }}>
                {Handle}
              </Link>
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

export default React.memo(SocialMediaDisplay);
