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
import { submitUserNcicCred } from "../../store/UserSlice";
import { IsMapEmptyOrnull } from '../../utils/utils';
import { isEmptyOrNull } from '../../utils/utils';
import CircularProgressLoader from '../../SharedComponents/CircularProgressLoader/CircularProgressLoader';

const schema = yup.object().shape({
    ncicUserName: yup.string().required('You must enter a user name'),
    ncicPassword: yup.string().required('Please enter your password.')
});

const defaultValues = {
    ncicUserName: '',
    ncicPassword: '',
};

function NCICAuthentication(props) {
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const user = useSelector(({ auth }) => auth.user);
    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.user.isloading);
    const ncicAuthUpdated = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.user.ncicAuthUpdated);

    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
        defaultValues,
        resolver: yupResolver(schema),
    });

    const { isValid, dirtyFields, errors } = formState;
    const [loading, setLoading] = useState();
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if ((!IsMapEmptyOrnull(user.data.ncicPassword) && !IsMapEmptyOrnull(user.data.ncicUserName))) {
            setValue('ncicPassword', user.data.ncicPassword)
            setValue('ncicUserName', user.data.ncicUserName)
        } else {
            setValue('ncicUserName', "")
            setValue('ncicPassword', "")
        }

    }, []);

    function onSubmit(model) {
        let userId = localStorage.getItem("userId");
        if (!isEmptyOrNull(userId)) {
            let data = {
                _id: userId,
                ncicUserName: model.ncicUserName,
                ncicPassword: model.ncicPassword,
            }
            dispatch(submitUserNcicCred(data));
            setValue('ncicUserName', "")
            setValue('ncicPassword', "")
        }
        else {
            history.push('/auth/login');
        }
    }

    useEffect(() => {
        if (ncicAuthUpdated && props.isLink) {
            history.push('/mobileDispatchNew');
        }
    }, [ncicAuthUpdated])

    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);

    return (
        <div className="w-full">
            {loading && < CircularProgressLoader loading={loading} />}
            <form className="flex flex-col justify-center w-full" autoComplete="off" onSubmit={handleSubmit(onSubmit)}>
                <Controller
                    name="ncicUserName"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            className="mb-16"
                            type="text"
                            autoFocus
                            autoComplete="chrome-off"
                            error={!!errors.ncicUserName}
                            helperText={errors?.ncicUserName?.message}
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
                            required
                        />
                    )}
                />

                <Controller
                    name="ncicPassword"
                    control={control}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            className="mb-16"
                            label={t("password")}
                            type="password"
                            autoComplete="chrome-off"
                            error={!!errors.ncicPassword}
                            helperText={errors?.ncicPassword?.message}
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
                    {t("submit")}
                </Button>
            </form>
        </div>
    );
}

export default NCICAuthentication;
