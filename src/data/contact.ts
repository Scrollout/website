// Recipients of the request forms, one mailbox per form. Never printed in the page:
// the component base64-encodes the address and public/mailform.js builds the mailto on submit.
// The request forms are disabled: set to true to show them again on /safe-senders and /reputation.
export const formsEnabled = false;

export const contactTo = {
  'safe-senders': 'marius.gologan+safe-senders@gmail.com',
  removal: 'marius.gologan+reputation@gmail.com',
} as const;
