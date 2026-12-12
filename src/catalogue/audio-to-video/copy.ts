import type { ToolCopy } from '../types';

/** Audio to Video (MP3 to MP4): the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Audio to Video: MP3 + Picture to MP4 for YouTube | YappyKit",
  "seoDescription": "Turn an MP3 or podcast and a cover picture into an MP4 video for YouTube, Instagram or TikTok: square, landscape or portrait. Made in your browser.",
  "heroTitle": "Audio to video",
  "heroNote": "Combine an audio file with a cover picture into an MP4 video you can post: square for Instagram, landscape for YouTube, or portrait for Reels, Shorts and TikTok. Nothing is uploaded.",
  "content": {
    "howItWorks": [
      "Most video sites do not accept audio on its own. To post a song, a podcast episode or a voice note, it has to be a video, and the simplest video is one still picture for the whole length of the sound. This tool makes exactly that.",
      "Pick the audio and a picture, such as album art, a photo or a logo, then choose the shape. Whole picture fits all of it inside the frame and fills the rest with the picture's own average colour; Fill the frame covers the frame and crops the edges.",
      "The video is H.264 with AAC audio in an MP4 file, which every major site accepts. Because the picture never changes, it is encoded at two frames a second, which keeps the file small and the work quick.",
      "Everything runs in your browser with ffmpeg compiled to WebAssembly. Neither the audio nor the picture is uploaded. A long podcast can take a few minutes to encode."
    ],
    "steps": [
      "Pick your audio file.",
      "Pick a picture.",
      "Choose the shape and how the picture fits.",
      "Make the video, watch it, and download the MP4."
    ],
    "tips": [
      "Square works everywhere and crops least on phones.",
      "Use a picture at least as large as the video, 1080 pixels or more, so it stays sharp.",
      "For YouTube, landscape with Whole picture keeps square album art intact.",
      "Trim the audio first with the Audio Trimmer if you only want a clip."
    ],
    "faqs": [
      {
        "q": "How do I convert MP3 to MP4 with a picture?",
        "a": "Pick the MP3 and a picture here, choose a shape, and press Make video. The result is an MP4 with the picture shown for the whole song."
      },
      {
        "q": "Can I upload the video to YouTube and Instagram?",
        "a": "Yes. The video is H.264 and AAC in an MP4 file, which YouTube, Instagram, TikTok, Facebook and X all accept. Choose the shape that suits the site."
      },
      {
        "q": "Why is the video only two frames a second?",
        "a": "The picture does not move, so more frames would only make the file bigger and the encode slower. Players and sites handle low frame rates for still videos without any problem."
      },
      {
        "q": "Are my files uploaded?",
        "a": "No. The video is made in your browser and saved on your device."
      }
    ]
  },
  "article": {
    "heading": "Posting sound where only video is allowed",
    "paragraphs": [
      "YouTube, Instagram, TikTok and most social sites are built around video. Musicians sharing a track, podcasters sharing an episode and anyone sharing a recording run into the same wall: an MP3 cannot be uploaded on its own. The usual answer is a still video, one picture shown for the entire length of the audio, and it is the format of countless official audio uploads on YouTube.",
      "Making one normally means opening a video editor, importing a picture, stretching it to the length of the song and exporting. This tool does the same in one step. It draws the frame from your picture at the chosen size, then hands that frame and your audio to ffmpeg, running in your browser, which loops the picture for exactly as long as the audio lasts.",
      "The shape depends on where the video is going. Square, 1080 by 1080, suits Instagram and most feeds, and looks fine on YouTube too. Landscape, 1920 by 1080, fills a YouTube player or a television. Portrait, 1080 by 1920, fills a phone screen for Reels, Shorts and TikTok. Album art is square, so on a landscape or portrait frame Whole picture leaves bands at the sides, which are filled with the art's own average colour so they blend in.",
      "Because nothing moves, the video can be encoded very efficiently. It uses two frames a second and H.264's still-image tuning, so a four-minute song becomes a video only a little larger than the audio itself. The audio is encoded as AAC at 192 kbit/s, which sites then re-encode in their own way.",
      "All of this happens on your device. Neither the audio nor the picture is uploaded, which matters for unreleased music and private recordings. The trade-off is time: the encoder runs on one processor core in the browser, so a long podcast episode can take a few minutes. Keep the tab open until it finishes."
    ]
  }
};

export default copy;
