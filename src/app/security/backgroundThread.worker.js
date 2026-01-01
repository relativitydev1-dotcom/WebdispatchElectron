import { encrypt, decrypt } from '../security'
function getDataUsingWorker(data) {

    // eslint-disable-next-line no-undef
    var xhr = new XMLHttpRequest();
    xhr.open("GET", data.APIUrl, false);
    xhr.setRequestHeader('Access-Control-Allow-Origin', '*');
    xhr.setRequestHeader('Access-Control-Allow-Methods', 'GET');
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.setRequestHeader('Content-type', 'application/json');
    //xhr.setRequestHeader('Authorization', 'custom ' + data.Token);
    xhr.setRequestHeader('Authorization', 'Bearer ' + data.Token);
    xhr.send();

    if (xhr.status === 200) {
        return JSON.parse(xhr.responseText);
    }
    else {
        return []
    }
}

export default getDataUsingWorker;

