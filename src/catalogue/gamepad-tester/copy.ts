import type { ToolCopy } from '../types';

/** Gamepad Tester: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Gamepad Tester: Check Every Button and Stick Online | YappyKit",
  "seoDescription": "Test a game controller in your browser: every button, trigger and stick, with a count of what works and a vibration check. Xbox, PlayStation and more.",
  "heroTitle": "Gamepad tester",
  "heroNote": "Connect a controller and press its buttons. Each one lights while held and stays marked once it has worked, the triggers show how far they travel, and the sticks show where they sit. Nothing is recorded or sent.",
  "content": {
    "howItWorks": [
      "Browsers can read game controllers through the Gamepad API, but only after a button is pressed on the page, so a site cannot quietly list your devices. Once you press one, this page reads the controller about sixty times a second and draws every button, trigger and stick.",
      "Each button turns solid while you hold it and stays marked after it has worked once. The line at the top counts them, so a full pass ends with a plain answer: 17 of 17 buttons work, or 16 of 17 and the one that did not is the one still unmarked.",
      "Triggers and some buttons are analogue, so each tile also shows a value from 0 to 1 and a bar. A trigger that never reaches 1.00 when pressed fully is worn or dirty. The two circles show the sticks; for a closer look at a stick that moves on its own, use the Stick Drift Test.",
      "When the browser recognises the controller, it uses the standard layout and names the buttons for both Xbox and PlayStation. When it does not, the buttons are numbered, which is still enough to find one that does not respond."
    ],
    "steps": [
      "Connect the controller by USB cable or Bluetooth.",
      "Press any button on it so the browser shows it to the page.",
      "Press every button, pull both triggers all the way and roll both sticks around their edges.",
      "Check the count at the top, and press Test vibration if your controller has motors."
    ],
    "tips": [
      "If the page still says to press a button, try another USB port or cable. Some charge-only cables carry no data.",
      "With several controllers connected, choose which one to test from the buttons at the top.",
      "Steam, DS4Windows and similar tools can take over a controller. Close them if buttons are missing or doubled.",
      "Vibration needs both a controller with motors and a browser that lets pages use them. Chrome and Edge do for most controllers."
    ],
    "faqs": [
      {
        "q": "How do I test my controller online?",
        "a": "Connect it, open this page and press any button. Then press every button and move both sticks. Each button that works stays marked, and the count at the top tells you how many have worked."
      },
      {
        "q": "Why does the page not see my controller?",
        "a": "Browsers only show a controller to a page after a button on it has been pressed while the page is open. If pressing does nothing, reconnect it, try a different cable or port, and close apps such as Steam that may have taken it over."
      },
      {
        "q": "Does it work with PlayStation and Xbox controllers?",
        "a": "Yes. Xbox, PlayStation, Switch Pro and most generic controllers work. When the browser knows the layout, buttons are named for both Xbox and PlayStation; otherwise they are numbered."
      },
      {
        "q": "Is anything recorded?",
        "a": "No. The page reads the controller while it is open and forgets it when you leave. Nothing is stored or sent."
      }
    ]
  },
  "article": {
    "heading": "Testing a controller button by button, and what the numbers mean",
    "paragraphs": [
      "A controller is a set of switches and sensors that report to the computer many times a second. The Gamepad API lets a web page read that report: a list of buttons, each with a pressed flag and a value between 0 and 1, and a list of axes, each between minus 1 and 1. Everything on this page is drawn from that list, so it shows exactly what a game would see.",
      "Digital buttons, the face buttons and the bumpers, report either 0 or 1. A button that flickers between the two while held, or needs a hard press before it turns on, has a dirty or worn contact. Press each one a few times. The tile should go solid the moment you press and clear the moment you let go.",
      "Analogue inputs report every value in between. The triggers on most modern controllers are analogue, so pulling one slowly should move its bar smoothly from 0.00 to 1.00. A trigger that stops at 0.90 or jumps in steps will still work in most games, but racing games that use the full range will feel it. The sticks report two axes each, drawn as a dot inside a circle.",
      "The count at the top is the quickest way to judge a controller you are buying second hand or sending back. A standard layout has 17 buttons, counting the stick presses and the home button, and some controllers report an 18th for a touchpad. If the count stops short after you have pressed everything, the unmarked tile is the faulty one, and you can say exactly which button it is.",
      "Vibration is the one thing a page has to ask for rather than read. Where the controller and browser allow it, Test vibration runs both motors for just over half a second. If the button is disabled, the browser does not offer vibration for that controller, which says nothing about whether the motors work in games."
    ]
  }
};

export default copy;
