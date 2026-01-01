import FuseScrollbars from '@fuse/core/FuseScrollbars';
import { styled } from '@mui/material/styles';
import Divider from '@mui/material/Divider';
import { motion } from 'framer-motion';
import { memo, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getChat } from './store/chatSlice';
import { selectContacts, selectSelectedContactId } from './store/contactsSlice';
import { openChatPanel } from './store/stateSlice';
import ContactButton from './ContactButton';
import { selectChats } from './store/chatsSlice';

const Root = styled(FuseScrollbars)(({ theme }) => ({
  background: theme.palette.background.paper,
}));

function ContactList(props) {
  //const dispatch = useDispatch();
	const contacts = useSelector(selectContacts);
	//const selectedContactId = useSelector(({ chatPanel }) => chatPanel.contacts.selectedContactId);
	//const user = useSelector(({ chatPanel }) => chatPanel.user);

	const classes = useStyles();
	const contactListScroll = useRef(null);

	// const handleContactClick = contactId => {
	// 	dispatch(openChatPanel());
	// 	dispatch(getChat({ contactId }));
	// 	scrollToTop();
	// };


	// const scrollToTop = () => {
	// 	contactListScroll.current.scrollTop = 0;
	// };

	// const ContactButton = ({ contact }) => {
	// 	return (
	// 		<Tooltip title={contact.name} placement="left">
	// 			<Button
	// 				onClick={() => handleContactClick(contact.id)}
	// 				className={clsx(classes.contactButton, { active: selectedContactId === contact.id })}
	// 			>
	// 				{contact.unread && <div className={classes.unreadBadge}>{contact.unread}</div>}
	// 				<div className={clsx(contact.status, classes.status)} />
	// 				<Avatar src={contact.profileUrl} alt={contact.name}>
	// 					{!contact.avatar || contact.avatar === '' ? contact.name[0] : ''}
	// 				</Avatar>
	// 			</Button>
	// 		</Tooltip>
	// 	);
	// };

  return (
    <Root
      className="flex shrink-0 flex-col overflow-y-auto py-8 overscroll-contain"
      ref={contactListScroll}
      option={{ suppressScrollX: true, wheelPropagation: false }}
    >
      {contacts.length > 0 && (
				<>
					
						{/* {user &&
							user.chatList &&
							user.chatList.map(chat => {
								const contact = contacts.find(_contact => _contact.id === chat.contactId);
								return <ContactButton key={contact.id} contact={contact} />;
							})}
						<Divider className="mx-24 my-8" />
						{contacts.map(contact => {
							const chatContact = user.chatList.find(_chat => _chat.contactId === contact.id);
							return !chatContact ? <ContactButton key={contact.id} contact={contact} /> : '';
						})} */}
					
				</>
			)}
    </Root>
  );
}

export default memo(ContactList);
