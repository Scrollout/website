// Recipients of the request forms, one mailbox per form. Never printed in the page:
// the component base64-encodes the address and public/mailform.js builds the mailto on submit.
export const contactTo = {
  'safe-senders': 'marius.gologan+safe-senders@gmail.com',
  removal: 'marius.gologan+reputation@gmail.com',
} as const;
