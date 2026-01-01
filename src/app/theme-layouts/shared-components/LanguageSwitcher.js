import Button from '@mui/material/Button';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { changeLanguage, selectCurrentLanguage, selectLanguages } from 'app/store/i18nSlice';
import { updateUserLanguage } from 'src/app/auth/store/userSlice';
import Language from '../../../Language.json';

function LanguageSwitcher(props) {

  const currentLanguage = useSelector(selectCurrentLanguage);
  let languages = useSelector(selectLanguages);
  const [menu, setMenu] = useState(null);
  const dispatch = useDispatch();

  const langMenuClick = (event) => { setMenu(event.currentTarget); };

  let x = localStorage.getItem('defaultLanguage')

  const langMenuClose = () => {
    setMenu(null);
  };

  function handleLanguageChange(lng) {
    dispatch(changeLanguage(lng.id));
    dispatch(updateUserLanguage(lng.id));
    langMenuClose();
  }

  useEffect(() => {
    dispatch(changeLanguage(x));
  }, [x]);

  let flag = currentLanguage !== undefined ? currentLanguage.flag !== undefined && currentLanguage.flag !== null ? currentLanguage.flag : 'us' : "us"
  languages = languages !== undefined && languages !== null ? languages : Language

  return (
    <>
      <Button className="h-40 w-64" onClick={langMenuClick}>
        <img
          className="mx-4 min-w-20"
          src={`assets/images/flags/${flag}.png`}
          alt={currentLanguage !== undefined ? currentLanguage.title : "English"}
        />

        <Typography className="mx-4 font-semibold uppercase" color="text.secondary">
          {currentLanguage !== undefined ? currentLanguage.id : "en"}
        </Typography>
      </Button>

      <Popover
        open={Boolean(menu)}
        anchorEl={menu}
        onClose={langMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        classes={{
          paper: 'py-8',
        }}
      >
        {languages.map((lng) => (
          <MenuItem key={lng.id} onClick={() => handleLanguageChange(lng)}>
            <ListItemIcon className="min-w-40">
              <img
                className="min-w-20"
                src={`assets/images/flags/${lng.flag}.png`}
                alt={lng.title}
              />
            </ListItemIcon>
            <ListItemText primary={lng.title} />
          </MenuItem>
        ))}
      </Popover>
    </>
  );
}

export default LanguageSwitcher;
