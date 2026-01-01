
import { encrypt, decrypt } from '../security'

function postDataUsingWorker(data) {

    // eslint-disable-next-line no-undef
    var xhr = new XMLHttpRequest();
    xhr.open("POST", data.APIUrl, false);
    xhr.setRequestHeader('Access-Control-Allow-Origin', '*');
    xhr.setRequestHeader('Access-Control-Allow-Methods', 'POST');
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.setRequestHeader('Content-type', 'application/json');
    //xhr.setRequestHeader('Authorization', 'custom ' + data.Token);
    xhr.setRequestHeader('Authorization', 'Bearer ' + data.Token);
    // xhr.setRequestHeader('body', + data1.body);
    xhr.send(data.data)

    if (xhr.status === 200) {
        return JSON.parse(xhr.responseText);
    }
    else {
        return []
    }
}

export default postDataUsingWorker;

