import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import moment from 'moment';

const fw_80 = {
    fontWeight: '800',
    fontSize: '17px'
}

const fw_8 = {
    fontWeight: '600',
    fontSize: '17px'
};

function NotesList(props) {
    return <div>
        <Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
            <CardContent>
                <Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
                    <Grid item xs={6}>
                        {props.value.noteDateTime !== ""
                            ? (
                                <span style={fw_8}>
                                    {moment(new Date(props.value.noteDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
                                </span>
                            )
                            : <span style={fw_8}>{props.value.noteDateTime} </span>
                        }
                    </Grid>
                    <Grid item xs={6}>
                        <span style={fw_80}>{props.value.noteBy} </span>
                    </Grid>
                    <Grid item xs={12}>
                        {props.value.note.indexOf('</') !== -1
                            ? (
                                <div dangerouslySetInnerHTML={{ __html: props.value.note.replace(/(<? *script)/gi, 'illegalscript') }} >
                                </div>
                            )
                            : <span style={fw_8}>{props.value.note} </span>
                        }
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    </div>
}

export default NotesList;