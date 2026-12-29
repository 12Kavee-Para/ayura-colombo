// A massage has one canonical page. Category membership is independent of the URL.
export const families = [
  {
    id:'nadi', short:'Nadi', si:'නාඩි', subtitle:'Pulse massage', image:'hand-massage',
    title:'Pulse massage', intro:'Choose where you’d like your therapist to focus.',
    items:['knee','back','palm','shoulder']
  },{
    id:'thavili', short:'Thawili', si:'තැවිලි', subtitle:'Fomentation massage', image:'steamed-poultices',
    title:'Fomentation massage', intro:'Ask how a warm compress fits into your session.',
    items:['sciatica']
  },{
    id:'washpa', short:'Washpa', si:'වාෂ්ප', subtitle:'Steam massage', image:'swedana',
    title:'Steam massage', intro:'Choose a foot or knee massage to pair with steam.',
    items:['foot','knee']
  },{
    id:'relaxation', short:'Relaxing & Body', si:'සුවතා සම්බාහන', subtitle:'Massage', image:'scalp-massage',
    title:'Relaxing & body massage', intro:'Choose a shorter visit or take time for the whole body.',
    items:['head','short-face','beauty-face','abdomen','full-body']
  }
]
export const treatments = {
  knee:{
    name:'Knee massage', si:'දණහිස්', image:'knee', times:['15','15','15'], copy:85,
    intro:'Choose one knee or both. Show your therapist exactly where you’d like more attention around the joint.',
    question:'Can I ask about steam?', answer:'Yes. The knee session appears under both Pulse and Steam. Ask which option is available and how much time to allow.'
  },
  back:{
    name:'Back massage', si:'කශේරුකා', image:'body-massage', times:['20','20','20'], copy:91,
    intro:'This massage follows the muscles on either side of your spine. Point out where you’d like your therapist to slow down.',
    question:'Can I focus on the upper back?', answer:'Yes. Tell us where you want the session to begin and end. For the tops of the shoulders, compare the shoulder session.'
  },
  palm:{
    name:'Palm massage', si:'අත්ල', image:'hand-massage', times:['15','15','15'], copy:97,
    intro:'A short visit for the palms of your hands. Ask for equal time on both palms or a little longer on one side.',
    question:'Does this include my wrists?', answer:'This visit centres on the palms. If you want to include your wrists, ask your therapist about the area from your forearm to your fingertips.'
  },
  shoulder:{
    name:'Shoulder massage', si:'උරහිස්', image:'shoulder', times:['15–20','15–20','20'], copy:105,
    intro:'Choose one shoulder or both. Let your therapist know where you carry tension and how much pressure feels comfortable.',
    question:'How does it differ from back massage?', answer:'The shoulder session stays near the tops of your shoulders. Back massage follows a longer line beside the spine.'
  },
  sciatica:{
    name:'Massage for Sciatica', si:'සයටිකා', image:'pinda-sweda', times:['30–35','30','35'], copy:115,
    intro:'Start with a private conversation. Ask the practitioner about the areas covered and how the warming step works.',
    question:'What should I ask before a visit?',answer:'Ask about positioning, warmth and time. Discuss suitability privately with a practitioner before requesting a session.'
  },
  foot:{
    name:'Foot massage', si:'පාද', image:'foot-massage', times:['20–25','20–25','20–25'], copy:126,
    intro:'Take time for your feet. Tell your therapist whether you’d like more attention around the heels, arches or toes.',
    question:'Should I allow extra time for steam?',answer:'Ask the team to confirm the full visit length when you request a steam session alongside a foot massage.'
  },
  head:{
    name:'Head massage', si:'ශීර්ෂ', image:'scalp-massage', times:[null,null,null], copy:144,
    intro:'Settle in for a quiet scalp massage. Your therapist can spend more time near the crown or the back of your head.',
    question:'Can I choose the pressure?',answer:'Yes. Tell us whether you prefer a light touch or a firmer rhythm, and which areas of your scalp you’d like us to skip.'
  },
  'short-face':{
    name:'Short face massage',si:'මුහුණ',image:'short-face', times:['10–15','10–15','10'],copy:150,
    intro:'Choose this shorter visit for a few quiet minutes of facial massage. Let us know which areas of your face you would like us to focus on.',
    question:'What if I’d like more time?',answer:'Compare the beauty facial massage. The longer appointment gives you more time to discuss your preferences and settle in.'
  },
  'beauty-face':{
    name:'Beauty facial massage', si:'රූපලාවණ්‍ය', image:'mukha-lepa', times:[null,'30',null], copy:156,
    intro:'Give yourself more time for facial care. This longer appointment leaves room to talk through your preferences and settle into a slower pace.',
    question:'Can I ask you to avoid certain areas?',answer:'Yes. Point them out before the session begins. You can also choose the short face massage for a briefer visit.'
  },
  abdomen:{
    name:'Abdominal massage',si:'උදර',image:'abdomen', times:['20','20','20'],copy:164,
    intro:'This visit centres on the abdomen. Before any massage begins, your therapist will explain the area involved and ask whether you’re comfortable proceeding.',
    question:'Can I change my mind?',answer:'Yes. You can ask a question privately, change your mind or stop at any point. There is no need to describe personal concerns on the booking form.'
  },
  'full-body':{
    name:'Full-body massage',si:'ශරීර',image:'body-massage', times:['90–105','105','90'],copy:170,
    intro:'Choose a longer visit when you’d like attention across several areas. We’ll agree on what to include, what to leave out and where to spend the most time.',
    question:'Can I have a quiet session?', answer:'Of course. Let us know at the beginning. You can still ask for a change of pressure at any point.'
  }
}
