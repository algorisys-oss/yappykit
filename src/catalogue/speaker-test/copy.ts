import type { ToolCopy } from '../types';

/** Speaker Test: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Speaker Test: Left, Right, Stereo and Bass Check | YappyKit",
  "seoDescription": "Test your speakers or headphones: left and right channels, a sweep from 20 Hz to 20 kHz and a phase check for wiring. The sound is made in your browser.",
  "heroTitle": "Speaker and headphone test",
  "heroNote": "Check that left plays on the left and right on the right, hear how low and high your speakers reach, and find out if a speaker is wired backwards. The sound is made in your browser.",
  "content": {
    "howItWorks": [
      "Each check plays a short sound made in your browser with the Web Audio API, so nothing is downloaded. Left and Right play three beeps from one side only, and Both plays them from both, which should sound centred between the speakers.",
      "The sweep plays a tone that rises from 20 Hz, the lowest bass people can hear, to 20 kHz, the highest, over twelve seconds. Listen for where it starts and where it fades: small speakers often start at around 100 Hz, and most adults stop hearing it somewhere between 14 and 17 kHz.",
      "The phase check plays a low hum twice. In phase, both speakers push and pull together and the hum sounds full and centred. Out of phase, one speaker is reversed, so the hum sounds thin and seems to come from nowhere. If In phase sounds like that instead, one speaker is wired backwards.",
      "The tones are kept quiet on purpose, but turn your volume down before you start, especially with headphones."
    ],
    "steps": [
      "Turn your volume down to about a third.",
      "Play Left, then Right, and check each comes from the correct side.",
      "Play the sweep and note where the sound starts and stops.",
      "Play In phase, then Out of phase, and compare how they sound."
    ],
    "tips": [
      "For headphones, check the L and R marks on each cup before you start.",
      "If Left plays on the right, the speakers or the headphone plug are swapped, or a sound setting has reversed the channels.",
      "On a phone or laptop with one speaker, Out of phase may sound almost silent, because the two signals cancel. That is expected.",
      "Stop the sweep if any tone is uncomfortable. High frequencies can be piercing on some headphones."
    ],
    "faqs": [
      {
        "q": "How do I test left and right speakers?",
        "a": "Press Play left and Play right. Each plays three beeps from one side only. If the sound comes from the wrong side, the speakers or headphones are swapped."
      },
      {
        "q": "What does out of phase mean?",
        "a": "It means one speaker moves in while the other moves out. Low sounds then partly cancel and the sound loses its centre. It happens when a speaker’s plus and minus wires are swapped."
      },
      {
        "q": "Why can I not hear the end of the sweep?",
        "a": "Most adults cannot hear above about 15 to 17 kHz, and the limit drops with age. Many small speakers and earbuds also cannot play very high or very low notes."
      },
      {
        "q": "Is anything recorded?",
        "a": "No. The page only plays sound. It never uses your microphone and sends nothing anywhere."
      }
    ]
  },
  "article": {
    "heading": "Checking channels, range and phase, and what each one tells you",
    "paragraphs": [
      "A stereo system has two channels, left and right, and many problems come down to one of them going to the wrong place or not arriving at all. The channel checks answer the simplest question: when the left channel plays, does the sound come from your left? On headphones, a swap is easy to miss until a game puts footsteps on the wrong side.",
      "Both plays the same beeps through both channels at once. With speakers placed well and wired correctly, the sound should seem to come from a point in the middle, between them. If it leans to one side, one speaker is louder, further away or partly blocked, or the balance setting on your computer is off centre.",
      "The sweep tests range. Human hearing runs from about 20 Hz to 20 kHz when young, and the top end falls with age, so most adults lose the sweep somewhere in the mid teens of kHz. Speakers have limits too. Laptop and phone speakers rarely play much below 100 to 200 Hz, so the sweep starts silently and fades in as it rises. A good subwoofer or pair of headphones fills that gap.",
      "The phase check finds a wiring fault that is easy to make and hard to hear. Each speaker has a plus and a minus terminal, and if one speaker is connected the other way round, it moves in while its partner moves out. Bass then partly cancels in the room and the stereo image goes vague. The test plays the same hum both ways so you can compare: the version that sounds fuller and more centred is the one where your speakers agree.",
      "Everything here is generated in your browser, so there are no files to download and no recordings. The levels are kept low, but a plain sine tone can still be loud on headphones turned up for music. Start with the volume low and raise it until the beeps are comfortable."
    ]
  }
};

export default copy;
