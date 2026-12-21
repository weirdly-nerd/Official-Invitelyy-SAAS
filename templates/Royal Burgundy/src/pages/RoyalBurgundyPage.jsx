import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { DEFAULT_PREVIEW_WISHES, getDefaultInvitationContent } from '../data/templates.js';
import RoyalBurgundyInvitation from '../components/RoyalBurgundyInvitation.jsx';

export default function RoyalBurgundyPage({ isFramePreview = false }) {
  const [invite, setInvite] = useState(() => ({
    subdomain: 'rahul-priya',
    content: getDefaultInvitationContent(),
    settings: {
      showRsvp: true,
      showWishes: true,
      showGallery: true,
      showCountdown: true,
      showGuestCount: true,
      languages: ['en', 'hi', 'gu', 'mr', 'ta', 'te', 'ur'],
      defaultLanguage: 'en'
    },
    wishes: DEFAULT_PREVIEW_WISHES
  }));

  useEffect(() => {
    if (isFramePreview) return;
    api
      .getPublicInvite('rahul-priya')
      .then((data) => {
        if (data?.content) {
          setInvite({
            subdomain: data.subdomain || 'rahul-priya',
            content: data.content,
            settings: data.settings || {},
            wishes: Array.isArray(data.wishes) && data.wishes.length ? data.wishes : DEFAULT_PREVIEW_WISHES
          });
          api.recordView(data.subdomain || 'rahul-priya').catch(() => {});
        }
      })
      .catch(() => {});
  }, [isFramePreview]);

  return (
    <RoyalBurgundyInvitation
      content={invite.content}
      settings={invite.settings}
      subdomain={invite.subdomain}
      isPreview={isFramePreview}
      showPreviewBanner={isFramePreview}
      initialWishes={invite.wishes}
    />
  );
}
