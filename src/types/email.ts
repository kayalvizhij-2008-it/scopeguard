export interface BuiltEmailResult {
  ok: true;
  email: EmailSendRequest;
  links: {
    gmailComposeUrl: string;
    mailtoUrl: string;
  };
}

export interface SendResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}
