const names = ['Lungile', 'Muvhuya'] as const
const couple = names.join(' & ')
const town = 'Tweefontein K'
const country = 'South Africa'
const location = town + ', ' + country
const zone = 'Africa/Johannesburg'
const arrival = new Date('2027-05-01T10:30:00+02:00')
const dateText = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: zone }).format(arrival)
const shortDate = dateText({ day: 'numeric', month: 'long', year: 'numeric' })
const phone = '+27823102283'
const pinMessage = 'Hello Lungile and Muvhuya, please could you send me the location pin for your wedding in ' + town + '? Thank you!'
export const wedding = {
  names, couple, monogram: 'L & M', town, location, country, zone, shortDate,
  arrivalUTC: arrival.toISOString(), time: dateText({hour: '2-digit', minute: '2-digit', hour12: false}),
  fullDate: dateText({weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}),
  attire: 'Traditional attire', phoneDisplay: '082 310 2283', tel: 'tel:' + phone,
  sms: 'sms:' + phone + '?body=' + encodeURIComponent(pinMessage),
  rsvpURL: 'https://luma.com/b6nv2lox',
  registryURL: null as string | null,
  mapURL: null as string | null, deadline: null as string | null,
  portraits: [
    {src:'/images/hero/portrait-01.webp', width:1536, alt:'Lungile and Muvhuya dressed in white, seated together in a vintage cream car.'},
    {src:'/images/hero/portrait-02.webp', width:1365, alt:'Lungile and Muvhuya reading their wedding newspaper together on a sofa.'},
    {src:'/images/hero/portrait-03.webp', width:1365, alt:'Lungile and Muvhuya embracing beneath a basket of garden flowers.'}
  ],
  photos: [
    { src: '/images/golden-hour.webp', alt: 'Two figures in woven wedding attire, their heads together in the golden evening light.' },
    { src: '/images/together.webp', alt: 'A black-and-white detail of a ringed hand resting on a sleeve.' },
    { src: '/images/celebration.webp', alt: 'Candles and cream flowers along a table beneath the trees.' }
  ],
  audio: '/audio/ziphi-nkomo-loop.mp3', calendar: '/wedding.ics',
  nav: [['Home','home'],['Invitation','invitation'],['The Details','details'],['Where to stay','stay'],['FAQs','faqs']],
  opening: 'The wedding of', detailsTitle: 'Our wedding day',
  letter: {
    title: 'Dear family & friends,',
    paragraphs: [
      'When we picture our wedding day, we imagine looking up and seeing all of you together. Some of you raised us. Some grew up alongside us. Others became family along the way.',
      'On the first Saturday in May, our Venda and Ndebele families will come together in Tweefontein K. We would love you to be there as we get married, to sing with us, dance with us and welcome one another as family.'
    ],
    closing: 'With love,'
  },
  stay: {
    heading: 'Where to stay',
    intro: 'Travelling to join us? Here’s where to look for a room near ' + town + '.',
    links: [
      {title:'Kgarebana Boutique Guesthouse', detail:'Kiosk Road, Tweefontein K · View rooms on LekkeSlaap', href:'https://www.lekkeslaap.co.za/accommodation/kgarebana-boutique-guesthouse/rooms'},
      {title:'Explore more places to stay', detail:'Find accommodation on Google Maps', href:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Accommodation near '+town+', Mpumalanga, '+country)}
    ],
    illustration: '/images/bushveld-1120.webp',
    sources: '/images/bushveld-640.webp 640w, /images/bushveld-1120.webp 1120w',
    turn: 'Turn for travel tips', back: 'See the postcard',
    note: 'Before booking, check the drive from your accommodation to the wedding. If you’re arriving that morning, ask your host about early check-in.',
    arrival: 'Guest arrival at '
  },
  guide: { title: 'Guest guide', registryLabel: 'Gift registry', intro: 'For any other questions, give us a call.',
    entries: [
      ['What should I wear?', 'We’d love you to come in traditional attire that reflects your own heritage.'],
      ['Where exactly should I go?', 'We’ll be gathering in ' + location + '.'],
      ['How do I reply for my family?', 'Please RSVP for each invited guest through our Luma event. If you need help replying for your family, give us a call.'],
      ['Can I change my RSVP?', 'If you replied on Luma, return to the event to manage your RSVP. If you used this invitation’s form, open “Reply directly to the couple” in the same browser to change your response.']
    ] },
  rsvp: { title: 'Will you join us?', intro: 'Please send one response for each invited guest.',
    acceptLabel: 'Joyfully accept', declineLabel: 'Regretfully decline',
    acceptThanks: 'Thank you. We can’t wait to see you in ' + town + ' on ' + dateText({day:'numeric',month:'long'}) + '.',
    declineThanks: 'Thank you for letting us know. We’ll miss you on the day.',
    privacy: 'Only the couple will use your details to organise the wedding and get in touch about your reply.',
    name: 'Full name', phone: 'Mobile number', email: 'Email address', emailHint: 'Leave your email if you’d like a wedding calendar invitation.', inviteRequested: 'Your calendar invitation has been requested.', diet: 'Dietary requirements', message: 'A message to the couple',
    submit: 'Send RSVP', edit: 'Change my response', another: 'Reply for another guest'
  }
}

export const labels = {
  home: 'Home', skip: 'Skip to invitation', cover: 'Opening invitation', navigation: 'Main navigation',
  rsvp: 'RSVP', menuOpen:'Open menu', menuClose:'Close menu',
  scroll:'Scroll', scrollTo:'Scroll to invitation',
  back:'Back to top',
  date:'Date', arrival:'Guest arrival', timeZone:'South African Standard Time', location:'Location', dress:'Dress code',
  pin:'Request a location pin', directions:'Get directions', call:'or call', deadline:'Please reply by',
  savedReplies:'Replies on this browser', guest:'Guest', newGuest:'New guest', openingReply:'Opening your reply…',
  retry:'Try again', savedFor:'Response saved for', guestResponse:'Guest response', response:'Your response',
  optional:'optional', website:'Website', saving:'Saving your reply…', retrySend:'Try sending again',
  saveChanges:'Save changes', openSaved:'Open saved response',
  unavailable:'We couldn’t open this reply. Try again in the original browser or call us.',
  allowStorage:'Please allow this browser to save your reply details, or call us.',
  conflict:'This reply changed in another tab. Open the saved response before editing again.',
  slowDown:'Please wait a minute, then try sending your reply again.',
  unconfirmed:'We couldn’t confirm your reply. Your entries are here. Please try again or call us.',
  validation: {
    text:'Please enter text.', attendance:'Please choose an answer.', name:'Enter your full name (2–100 characters).',
    phone:'Enter a South African mobile number or include your international country code.',
    email:'Enter one email address, such as name@example.com.',
    diet:'Please use 600 characters or fewer.', message:'Please use 1,200 characters or fewer.'
  }
}

export type EditorialPhoto = { src:string, alt:string, caption?:string }
export const editorial = {
  storyTitle: 'Our story',
  stories: [
    { photos:[
      {...wedding.portraits[2],caption:'Even in a room full of people, my eyes find yours.'},
      {src:'/images/our-story/bucket-hats.webp',alt:'Muvhuya and Lungile in matching bucket hats taking a selfie together.',caption:'With love to the people who raised us, and the friends who became family.'},
      {src:'/images/our-story/traditional-attire.webp',alt:'Lungile smiling and leaning towards Muvhuya as they pose outdoors in traditional attire.',caption:'Two families gave us roots. Together we grow.'}
    ], title:'The people who shaped us', text:'When we think about this day, we think of the people who raised us, the friends we grew up with, and those who became family along the way.' },
    { photos:[
      {...wedding.portraits[1],caption:'Our favourite headline. We’re getting married!'},
      {src:'/images/our-story/beadwork.webp',alt:'Lungile in colourful beadwork and a white shawl beside Muvhuya in a dark suit.',caption:'What we look forward to most is looking up and seeing you there.'},
      {...wedding.portraits[0],caption:'Wherever we’re going, I want the seat beside you.'}
    ], title:'Together in May', text:'Our Venda and Ndebele families will gather in Tweefontein K. What we look forward to most is looking up and seeing you there.' }
  ],
  heritageTitle: ['Two cultures.', 'Two families.', 'One future.'],
  heritageText: 'Rooted in the traditions that shaped us, united by the love we share, and surrounded by the people who mean the most to us.',
  attirePhotos: [] as EditorialPhoto[],
  venuePhoto: null as EditorialPhoto | null,
  countdownTitle: 'Until we gather',
  celebration: 'The day we’ve been waiting for is here. Thank you for celebrating with us.',
  closing: 'We look forward to celebrating with you.',
  getaway: {
    src: '/images/getaway.webp',
    srcSet: '/images/getaway-840.webp 840w, /images/getaway.webp 1365w',
    alt: 'Lungile and Muvhuya flashing peace signs from their cream vintage getaway car.'
  }
}

const smallerPhotos:Record<string,string> = {
  '/images/our-story/traditional-attire.webp':'/images/our-story/traditional-attire-840.webp',
  '/images/our-story/bucket-hats.webp':'/images/our-story/bucket-hats-840.webp',
  '/images/golden-hour.webp':'/images/golden-hour-840.webp',
  '/images/together.webp':'/images/together-840.webp',
  '/images/celebration.webp':'/images/celebration-840.webp'
}
export function photoSources(src:string) {
  if (src==='/images/our-story/beadwork.webp') return '/images/our-story/beadwork-840.webp 840w, '+src+' 1442w'
  const portrait=wedding.portraits.find(photo=>photo.src===src)
  if (portrait) return src.replace('.webp','-840.webp')+' 840w, '+src+' '+portrait.width+'w'
  return smallerPhotos[src] ? smallerPhotos[src]+' 840w, '+src+' 1672w' : undefined
}
