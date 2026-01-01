import { yupResolver } from '@hookform/resolvers/yup';
import TextField from '@mui/material/TextField';
import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import Icon from '@mui/material/Icon';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import * as yup from 'yup';
import _ from '@lodash';
import history from '@history';
import { submitUserRpsCred } from "../store/UserSlice";
import { isEmptyOrNull } from '../utils/utils';
import CircularProgressLoader from '../SharedComponents/CircularProgressLoader/CircularProgressLoader';
import { IsMapEmptyOrnull } from '../utils/utils';
import { Typography } from '@mui/material';

/**
 * Form Validation Schema
 */
const schema = yup.object().shape({
    rpsUser: yup.string().required('You must enter a user name'),
    rpspassword: yup.string().required('Please enter your password.')
});

const defaultValues = {
    rpsUser: '',
    rpspassword: '',
};

function RpsAuthComponent(props) {
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const user = useSelector(({ auth }) => auth.user);
    const login = useSelector(({ auth }) => auth.login);
    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.user.isloading);
    const rpsAuthUpdated = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.user.rpsAuthUpdated);
    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
        defaultValues,
        resolver: yupResolver(schema),
    });
    const { isValid, dirtyFields, errors } = formState;
    const [loading, setLoading] = useState();
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (!IsMapEmptyOrnull(user.data.rpsUser)) {
            if ((!IsMapEmptyOrnull(user.data.rpsUser.userName) && !IsMapEmptyOrnull(user.data.rpsUser.password))) {
                setValue('rpsUser', user.data.rpsUser.userName)
                setValue('rpspassword', user.data.rpsUser.password)
            } else {
                setValue('rpsUser', "")
                setValue('rpspassword', "")
            }
        }
    }, [reset, setValue, trigger, user]);

    useEffect(() => {
    }, [user]);

    function onSubmit(model) {
        let userId = localStorage.getItem("userId");
        if (!isEmptyOrNull(userId)) {
            dispatch(submitUserRpsCred({
                _id: userId,
                rpsUserName: model.rpsUser,
                rpsPassword: model.rpspassword
            }));
        }
        else {
            history.push('/auth/login');
        }
    }

    useEffect(() => {
        if (rpsAuthUpdated && props.isLink) {
            let ncicdata = JSON.parse(localStorage.getItem('NCICUserDetails'));
            if (user.data.ncicFlag && (ncicdata.ncicPassword === "" && ncicdata.ncicUserName === "")) {
                history.push('/auth/ncicAuth');
            } else {
                history.push('/mobileDispatchNew');
            }
        }
    }, [rpsAuthUpdated, user])

    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);

    return (
        <div className="w-full">
            {loading && < CircularProgressLoader loading={loading} />}
            <form className="flex flex-col justify-center w-full" autoComplete="off" onSubmit={handleSubmit(onSubmit)}>
                {
                    user.data?.lastRpsChange &&
                    <Typography className="font-semibold text-14 mb-6">{t("lastRpsChange")}: {new Date(user.data?.lastRpsChange)?.toLocaleString() ?? null}</Typography>
                }
                <Controller
                    name="rpsUser"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            className="mb-16"
                            type="text"
                            autoComplete="new-username"
                            error={!!errors.rpsUser}
                            helperText={errors?.rpsUser?.message}
                            label={t("userName")}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <Icon className="text-20" color="action">
                                            email
                                        </Icon>
                                    </InputAdornment>
                                ),
                            }}
                            variant="outlined"
                        />
                    )}
                />

                <Controller
                    name="rpspassword"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            className="mb-16"
                            label={t("password")}
                            type="password"
                            autoComplete="new-password"
                            error={!!errors.rpspassword}
                            helperText={errors?.rpspassword?.message}
                            variant="outlined"
                            InputProps={{
                                className: 'pr-2',
                                type: showPassword ? 'text' : 'password',
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowPassword(!showPassword)} size="large">
                                            <Icon className="text-20" color="action">
                                                {showPassword ? 'visibility' : 'visibility_off'}
                                            </Icon>
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                            required
                        />
                    )}
                />

                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    className="w-full mx-auto mt-16"
                    aria-label="Verify"
                    // disabled={_.isEmpty(dirtyFields) || !isValid}
                    value="legacy"
                >
                    {t("verify")}
                </Button>
            </form>
        </div>
    );
}

export default RpsAuthComponent;
