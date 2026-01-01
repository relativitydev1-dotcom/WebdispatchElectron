import { useSelector } from 'react-redux';
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Divider from '@mui/material/Divider';
import ListItemText from '@mui/material/ListItemText';
import { useTranslation } from 'react-i18next';

function IncidentPersonInvolvementTagsHistory(props) {
    const { userEntityHistoryData } = props;

    function displayInvolvementTagsValue(item) {
        return "Previous Involvement Tags: " + item.oldInvolvementTags.replace(/^\d+-/, '')
    }

    function displayUpdateInvolvementTagsValue(item) {
        return "Updated Involvement Tags: " + item.newInvolvementTags.replace(/^\d+-/, '')
    }

    return (
        <div>
            {userEntityHistoryData.length > 0 &&
                <Card>
                    <CardContent >
                        <List sx={{
                            width: '100%',
                            bgcolor: 'background.paper',
                            position: 'relative',
                            overflow: 'auto',
                            maxHeight: 90,
                            '& ul': { padding: 0 },
                        }}
                        >
                            {userEntityHistoryData && userEntityHistoryData.map((item, i) =>
                                <ListItem className='pointer' display='flex'>
                                    <div>
                                        <ListItemText display="block" primary={new Date(item.ModifiedDate).toUTCString().split('GMT')}
                                            primaryTypographyProps={{
                                                fontWeight: 700,
                                                fontSize: 14,
                                            }} />

                                        <ListItemText primary={displayInvolvementTagsValue(item)}
                                            primaryTypographyProps={{
                                                fontWeight: 500,
                                                fontSize: 14,
                                            }} />
                                        <ListItemText primary={displayUpdateInvolvementTagsValue(item)}
                                            primaryTypographyProps={{
                                                fontWeight: 500,
                                                fontSize: 14,
                                            }} />
                                        <Divider />
                                    </div>
                                </ListItem>
                            )}
                        </List>
                    </CardContent>
                </Card>
            }
        </div>
    )
}

export default IncidentPersonInvolvementTagsHistory;