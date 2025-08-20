export type Track = {
  title: string;
  image?: string;
  links: {
    soundcloud: string;
    youtube?: string;
    spotify?: string;
    appleMusic?: string;
  };
};
