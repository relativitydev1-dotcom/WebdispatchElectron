import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { encrypt, decrypt } from '../../security/crypto';

export const getArticleDetails = data => async dispatch => {
	try {
		await axios
			.post(`admin/api/articlesearch/getarticlebysearch`, encrypt(JSON.stringify(data)))
			.then(response => {
				if (response.status === 200) {
					return dispatch(articleListSuccess(JSON.parse(decrypt(response.data))));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(articleListSuccess([]));

				}
			})
			.catch(error => {
				return dispatch(articleListSuccess([]));
			});
	}
	catch (e) {
		return console.error(e.message);
	}
};

export const clearArticleSearchData = () => dispatch => {
	return dispatch(articleSearchListSuccess([]));
};


export const getArticleDetailsCopy = data => async dispatch => {
	try {
		await axios
			.post(`admin/api/articlesearch/getarticlebysearchCopy`, encrypt(JSON.stringify(data)))
			.then(response => {
				if (response.status === 200) {
					return dispatch(articleListSuccessCopy(JSON.parse(decrypt(response.data))));
				}

				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(articleListSuccessCopy([]));

				}
			})
			.catch(error => {
				return dispatch(articleListSuccessCopy([]));
			});
	}
	catch (e) {
		return console.error(e.message);
	}
};



export const clearArticleSearchDataCopy = () => dispatch => {
	return dispatch(articleSearchListSuccessCopy([]));
};

const initialState = {
	articleSuccess: false,
	articleData: [],
	searchhData: [],
	articleSuccessCopy: false,
	articleDataCopy: []
};

const articleSlice = createSlice({
	name: 'article',
	initialState,
	reducers: {
		articleListSuccess: (state, action) => {
			state.articleSuccess = true;
			state.articleData = action.payload;
		},
		articleSearchListSuccess: (state, action) => {
			state.articleSuccess = true;
			state.articleData = [];
		},

		articleListSuccessCopy: (state, action) => {
			state.articleSuccessCopy = true;
			state.articleDataCopy = action.payload;
		},
		articleSearchListSuccessCopy: (state, action) => {
			state.articleSuccessCopy = true;
			state.articleDataCopy = [];
		},

	},
	extraReducers: {}
});

export const { articleListSuccess, articleSearchListSuccess, articleListSuccessCopy, articleSearchListSuccessCopy } = articleSlice.actions;

export default articleSlice.reducer;
