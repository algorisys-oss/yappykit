import type { ToolCopy } from '../types';

/** Stick Drift Test: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Stick Drift Test: Check Controller Drift Online | YappyKit",
  "seoDescription": "Find out if your controller has stick drift. Let go of the sticks and measure: each stick gets a verdict against the deadzones games use. Works in your browser.",
  "heroTitle": "Stick drift test",
  "heroNote": "Connect your controller, let go of both sticks and press Measure. Three seconds of resting positions become a verdict for each stick: no drift, slight drift a game would hide, or drift that moves things on its own.",
  "content": {
    "howItWorks": [
      "Stick drift is when a controller reports movement while nobody is touching the stick. Your character creeps forward, the camera turns slowly, a menu scrolls by itself. It happens when the sensor under the stick wears or gets dirty, so the stick no longer reports the centre as zero.",
      "This page reads both sticks through the Gamepad API. When you press Measure, it records where each stick sits for three seconds while your hands are off, then reports the average resting position and the furthest it strayed from the centre.",
      "The verdict is placed against deadzones, the small area around the centre that games ignore. Under 5% of the stick’s travel is no drift. Between 5% and 15% is slight drift: a typical deadzone hides it, but a game with a small deadzone may creep. Over 15% moves things in most games.",
      "The live view shows the same two limits as rings. A healthy stick at rest sits inside the inner ring, and springs back there every time you let go."
    ],
    "steps": [
      "Connect the controller by USB or Bluetooth and press any button on it.",
      "Roll each stick around its edge a few times and let it spring back.",
      "Put the controller down on a table so nothing touches the sticks.",
      "Press Measure and read the verdict for each stick."
    ],
    "tips": [
      "Measure a few times. A stick that rests in a different place each time is worn, even if one reading looks fine.",
      "Roll the stick around its edge firmly a few times before measuring. Dust under the stick can make it settle off centre, and that sometimes clears it.",
      "If one stick drifts in a single game but measures fine here, raise that game’s deadzone setting rather than replacing the controller.",
      "Note the resting x and y values if you are making a warranty claim. They show the fault in numbers."
    ],
    "faqs": [
      {
        "q": "How do I know if my controller has stick drift?",
        "a": "Let go of the sticks and press Measure on this page. If a stick rests more than 15% of its travel away from the centre, it has drift that will show in most games. Between 5% and 15% is slight drift most games hide."
      },
      {
        "q": "Can stick drift be fixed?",
        "a": "Sometimes. Rolling the stick firmly around its edge can move dust aside, and some people clean the sensor with contact cleaner. Lasting drift usually means a worn sensor, which needs repair or a replacement stick module."
      },
      {
        "q": "Why does my stick drift in one game but not here?",
        "a": "Each game sets its own deadzone. A game with a very small deadzone picks up slight drift that this page calls fine or mild. Look for a deadzone setting in that game’s controls menu."
      },
      {
        "q": "Does this work with PS5 and Xbox controllers?",
        "a": "Yes. Any controller your browser can read works, including DualSense, DualShock, Xbox, Switch Pro and most generic ones."
      }
    ]
  },
  "article": {
    "heading": "What stick drift is, and how much of it a game will notice",
    "paragraphs": [
      "An analogue stick sits on two sensors, one for left and right and one for up and down. Older and cheaper sticks use potentiometers: a contact that slides along a resistive track. Over thousands of hours that track wears and collects dust, and the reading at the centre no longer comes back to exactly zero. The controller then reports a small push all the time, which the game turns into movement.",
      "Every stick is a little off at rest, which is why games use a deadzone. Inside it, any reading counts as zero. Deadzones are commonly set somewhere around a tenth to a fifth of the stick’s travel, and many games let you change them. So the question is not whether a stick is perfectly centred, but whether it rests outside the deadzone your games use.",
      "That is why this page gives three verdicts rather than a number alone. Under 5% of the travel, no game will notice. Between 5% and 15%, a default deadzone hides it, but a shooter or a racing game set up with a small deadzone for precision may creep. Over 15%, the stick will move things in most games, and raising the deadzone that far makes small movements feel dead.",
      "Measuring with your hands off matters. A thumb resting on the stick pushes it, and so does a controller lying on its sticks. Put it down flat, press Measure and wait the three seconds. Then do it again: a worn stick often rests somewhere different each time it springs back, while a healthy one returns to the same spot.",
      "If the verdict is drift, the report gives the resting position as x and y values between minus 1 and 1. A negative y means the stick leans up, which games read as forward. Those numbers are useful for a warranty claim, because they describe the fault in a way support staff can check on their own controller."
    ]
  }
};

export default copy;
