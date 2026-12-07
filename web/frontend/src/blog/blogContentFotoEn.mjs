// ─────────────────────────────────────────────────────────────────────────────
// FOTOĞRAF REHBERLERİ — İNGİLİZCE SÜRÜMLER (blogContentFoto.mjs içindeki TR yazılardan BAĞIMSIZ yazıldı).
// Türkçe yazının çevirisi DEĞİL: İngilizce arama niyetine göre farklı açı, giriş ve bölüm yapısı kullanır.
// Düğme/menü adları araç ekranındaki gerçek İngilizce metinlerdir. Kurum/platform sınırı için rakam verilmez.
// ─────────────────────────────────────────────────────────────────────────────

export const FOTO_EN = {
  // 1 ── Biçimler
  "jpg-png-webp-avif-heic-farki-hangisi-secilmeli": {
    title: "Image File Formats Explained: Which One Should You Save As?",
    description:
      "JPG, PNG, WebP, AVIF, HEIC, GIF, TIFF, BMP or ICO? Pick by what you are doing with the picture, not by jargon. A quick lookup list and the mistakes to avoid.",
    excerpt:
      "Skip the theory: tell us what the picture is for and we tell you the file type. Plus why renaming a file never converts it.",
    blocks: [
      { t: "lead", x: "Most people only need one answer: which file type should this picture be? Below you will find the answer by situation first, and the reasons afterwards, so you can stop reading as soon as you have what you need." },
      { t: "h2", x: "Quick lookup: pick by what you are doing" },
      { t: "ul", items: [
        "Sending a photo to a form, an employer, a school or a friend: JPG. It opens on practically everything.",
        "A screenshot, a logo or anything with sharp text: PNG. Letters stay crisp.",
        "A logo that must sit on a coloured background: PNG (or WebP/AVIF). Transparency is kept.",
        "Photos on your own website: WebP or AVIF for smaller files, JPG as the safe fallback.",
        "A photo straight from an iPhone that will not open elsewhere: it is probably HEIC, so convert it to JPG.",
        "A tiny animation or very plain graphic: GIF, which holds at most 256 colours.",
        "A file for a print shop or an archive: TIFF, which is big but loses nothing.",
        "A Windows or website icon: ICO.",
      ] },
      { t: "h2", x: "Why the sizes differ so much" },
      { t: "p", x: "Some types shrink a picture by quietly discarding fine detail you are unlikely to notice. JPG, WebP, AVIF and HEIC work this way and are called lossy. PNG, TIFF and BMP keep every pixel exactly, which is why they come out larger. Each time you re-save a lossy file a little more detail disappears, so convert once from the best copy you have rather than hopping between types." },
      { t: "h2", x: "Convert it in your browser" },
      { t: "steps", items: [
        { title: "Drop the picture in", x: "Add one file, or several if you have a batch." },
        { title: "Choose the target in “What do you want to convert to?”", x: "JPG, PNG, WebP, AVIF, GIF, BMP, TIFF and ICO are offered, each with a one-line hint. HEIC and SVG can be used as the source." },
        { title: "Press Convert", x: "The new file downloads. Several files arrive as one ZIP." },
      ] },
      { t: "cta", title: "Image Converter", x: "Save a picture as JPG, PNG, WebP, AVIF, GIF, BMP, TIFF or ICO. It runs in your browser, so the file does not leave your device.", btn: "Open the tool", tool: "/tools/resim-donusturucu" },
      { t: "h2", x: "Three mistakes that cost people time" },
      { t: "ul", items: [
        "Renaming photo.png to photo.jpg. The content is still PNG, so some programs and upload forms refuse it. Only a real conversion helps.",
        "Saving a screenshot with text as JPG. Thin letters can look slightly smudged; PNG avoids that.",
        "Expecting transparency from JPG. It cannot store it, and transparent areas turn white.",
      ] },
      { t: "tip", x: "Rule of thumb: when you do not know where a file will end up, JPG for photos and PNG for graphics will almost never let you down." },
    ],
    faq: [
      { q: "Which image file type is best?", a: "It depends on the job. JPG for photos that must open anywhere, PNG for sharp text or transparency, WebP or AVIF when a small file for a website matters most." },
      { q: "Are JPG and JPEG different?", a: "No. They are the same type. The three-letter .jpg ending exists because older systems limited extensions to three characters." },
      { q: "Will converting PNG to JPG lower the quality?", a: "A little detail is discarded because JPG is lossy. Photos look the same; thin text and sharp edges can look slightly softer." },
      { q: "Can I convert to HEIC here?", a: "No. HEIC can be opened and converted to other types, but it is not offered as an output type." },
      { q: "Is my picture uploaded anywhere?", a: "No. The conversion happens in your browser on your own device." },
    ],
  },

  // 2 ── HEIC
  "heic-dosyasi-nasil-acilir-jpg-yapma": {
    title: "HEIC to JPG: Open iPhone Photos on Windows, Mac, Online",
    description:
      "Got a .heic file that will not open? Four ways to deal with it on Windows and Mac, how to make an iPhone save JPG from now on, and a no-install converter.",
    excerpt:
      "A quick answer first, then the options for Windows, Mac and the iPhone itself, with what each one is good and bad at.",
    blocks: [
      { t: "lead", x: "Short answer: a .heic file is a normal iPhone photo saved in Apple's compact format. If a computer or a form cannot read it, turn it into a JPG. Pick the method below that matches your situation." },
      { t: "h2", x: "Option 1: Convert in the browser (any computer, nothing to install)" },
      { t: "steps", items: [
        { title: "Add the HEIC files", x: "Drop them onto the tool. Up to five HEIC files at once are free; converting more in one go is part of Pro." },
        { title: "Leave JPG selected", x: "JPG is already chosen in “What do you want to convert to?”." },
        { title: "Press Convert", x: "You get a JPG for one file, or a ZIP of JPGs for several." },
      ] },
      { t: "cta", title: "Image Converter", x: "Opens HEIC in your browser and saves JPG. The photo is not uploaded anywhere.", btn: "Open the tool", tool: "/tools/resim-donusturucu" },
      { t: "h2", x: "Option 2: Open it on a Mac" },
      { t: "p", x: "A Mac can open HEIC natively, and Preview can export a copy as JPG from its File menu. That is fine for a handful of pictures; it gets slow when you have dozens." },
      { t: "h2", x: "Option 3: Windows, the built-in route" },
      { t: "p", x: "Windows may need an extra codec from the Microsoft Store before the Photos app shows HEIC, and it does not always install on every PC. If you would rather not set that up, converting to JPG removes the problem for every program at once." },
      { t: "h2", x: "Option 4: Stop getting HEIC in the first place" },
      { t: "p", x: "On the iPhone open Settings > Camera > Formats and choose “Most Compatible”. New photos are then saved as JPG. Menu names can differ slightly between iOS versions, and photos you already took stay HEIC. When copying to a PC, the Photos settings for transferring to a Mac or PC can also convert automatically." },
      { t: "h2", x: "After converting" },
      { t: "ul", items: [
        "Open a couple of the JPGs before deleting any original HEIC file.",
        "The file name stays; only the ending changes.",
        "If a form has a size limit, the JPG may still need to be shrunk afterwards.",
      ] },
      { t: "tip", x: "Phone photos can carry the place they were taken. Before posting a picture publicly, look at what it holds with the location and camera info tool, and clear it if needed." },
    ],
    faq: [
      { q: "What is a HEIC file?", a: "It is the picture format iPhones use by default. It stores the same photo in a smaller file than JPG, but not every program or website accepts it." },
      { q: "Does HEIC to JPG lose quality?", a: "JPG discards a little detail, which is not visible in normal use. The converter saves at its highest quality setting." },
      { q: "Why will HEIC not open on my Windows PC?", a: "Windows may lack the codec needed for HEIC. Converting the file to JPG avoids relying on it." },
      { q: "How many HEIC files can I convert for free at once?", a: "Up to five. Converting more than five in one go needs Pro; a single file is always free." },
      { q: "Does converting upload my photos?", a: "No. Everything runs inside your browser." },
    ],
  },

  // 3 ── OCR
  "resimden-yazi-cikarma-ocr-nasil-yapilir": {
    title: "Image to Text: Copy Text from a Photo or Screenshot",
    description:
      "Read the text out of a screenshot, a photographed page or a sign, then copy it or save it as TXT. What works, what does not, and how to fix poor results.",
    excerpt:
      "A practical workflow for getting text out of pictures, plus a troubleshooting list for when the result comes out garbled.",
    blocks: [
      { t: "lead", x: "Text locked inside a picture cannot be selected, searched or pasted. Optical character recognition (OCR) reads the letters and gives you plain text back. Here is the fastest way to do it, and what to do when the result is messy." },
      { t: "h2", x: "Will it work on my picture? A 20-second check" },
      { t: "ul", items: [
        "Printed or typed text in a sharp image: yes, usually very well.",
        "Screenshots: the best case, because the letters are clean and straight.",
        "A page photographed at an angle, in shadow or out of focus: possible, with more mistakes.",
        "Handwriting: not read reliably. Please do not count on it.",
        "Languages: Turkish and English are read.",
      ] },
      { t: "h2", x: "Do it in three clicks" },
      { t: "steps", items: [
        { title: "Add the picture", x: "Drop one or more pictures in. Several are read in order and joined into one text." },
        { title: "Press “Read the text”", x: "The first run takes a few extra seconds because the language data is downloaded once." },
        { title: "Copy it or keep it", x: "Use “Copy text”, or download the result as a TXT file." },
      ] },
      { t: "cta", title: "Image to Text", x: "Reads the text in a photo or screenshot and gives you copyable text. Reading happens on your device and the image is not sent to a server.", btn: "Open the tool", tool: "/tools/resimden-yaziya-cevir" },
      { t: "h2", x: "When the result is garbled: what to try" },
      { t: "ul", items: [
        "Retake it flat and straight, with the text filling most of the frame and no shadow across the page.",
        "Crop to just the part you need; a small paragraph inside a big page reads worse.",
        "Use a screenshot instead of a camera photo whenever the text is on a screen.",
        "Zoom in before taking the screenshot so the letters are larger.",
        "Proofread. Similar shapes get swapped: o and ö, ı and i, 0 and O, 1 and l.",
      ] },
      { t: "tip", x: "Numbers deserve a second look. After reading an IBAN, a phone number or an amount, compare it with the original picture; one wrong digit is enough to break a payment." },
      { t: "h2", x: "Privacy and scanned PDFs" },
      { t: "p", x: "The picture is read in your browser and is not uploaded. If what you have is a whole scanned PDF rather than a picture, the dedicated PDF OCR tool is the better choice because it handles every page and keeps the document searchable." },
    ],
    faq: [
      { q: "How do I copy text from an image?", a: "Add the image, press “Read the text”, then use “Copy text” or download the TXT file." },
      { q: "Is there a limit to the languages?", a: "Turkish and English are supported. Text in other languages is not read reliably." },
      { q: "Why are there mistakes in the output?", a: "Blurry, small, tilted or shadowed text confuses character recognition. Retake the picture or crop it, then read again." },
      { q: "Can it read handwriting?", a: "Not reliably. It is built for printed and typed text." },
      { q: "Does it cost anything or need an account?", a: "No. It is free and works in the browser without signing up." },
    ],
  },

  // 4 ── Birleştirme
  "fotograflari-birlestirme-yan-yana-alt-alta": {
    title: "How to Combine Multiple Photos into One Image",
    description:
      "Join screenshots into one long picture, put two photos side by side for before and after, and set the order yourself. Step by step, in your browser.",
    excerpt:
      "Three common jobs with exact settings for each: a long screenshot, a before-and-after pair, and a set of receipts.",
    blocks: [
      { t: "lead", x: "You do not need an editing app to put several pictures into one. Here are the three jobs people do most, and the setting to pick for each." },
      { t: "h2", x: "Job 1: Turn several screenshots into one long image" },
      { t: "p", x: "Choose “Top to bottom”. Drop the screenshots in, move any that are in the wrong place with the arrow buttons, and press Merge. Because the tool matches their widths, the seams line up, which suits chats, articles and form steps." },
      { t: "h2", x: "Job 2: A before-and-after pair" },
      { t: "p", x: "Choose “Side by side”. The two pictures are brought to the same height so the comparison is fair. Put the “before” first in the list." },
      { t: "h2", x: "Job 3: Several receipts or pages in one file" },
      { t: "p", x: "Top to bottom works for receipts too. If the end goal is a document, remember that a photo-to-PDF tool keeps each picture on its own page, which is often tidier than one very tall image." },
      { t: "h2", x: "The click path" },
      { t: "steps", items: [
        { title: "Add at least two pictures", x: "Drop them all in at once; you can add more later." },
        { title: "Pick “How should they join?”", x: "Top to bottom, or Side by side." },
        { title: "Fix the order", x: "Use the up and down arrows on each row." },
        { title: "Press Merge", x: "The result downloads as JPG." },
      ] },
      { t: "cta", title: "Combine Photos", x: "Join several photos side by side or top to bottom in one image, in the order you choose. Everything runs on your device.", btn: "Open the tool", tool: "/tools/fotograflari-birlestirme" },
      { t: "h2", x: "Settings most people skip" },
      { t: "p", x: "Open “Spacing and file type (most people skip this)” if you want a small or medium gap between the pictures and a colour for it. For screenshots with text, choose PNG there; letters stay sharper than in JPG." },
      { t: "h2", x: "What if the pictures are different sizes?" },
      { t: "p", x: "They are matched to a common width (top to bottom) or height (side by side), using the median size. Large pictures shrink a little and small ones grow a little, so for the cleanest result start with pictures of a similar size. Very large totals are scaled down to stay within what a browser can handle." },
      { t: "tip", x: "Blur names, numbers and account details in your screenshots before merging. Once they are in one picture, everything gets shared together." },
    ],
    faq: [
      { q: "How do I put two pictures side by side?", a: "Add both, choose “Side by side” under “How should they join?”, and press Merge." },
      { q: "Can I change the order of the pictures?", a: "Yes. Use the arrow buttons next to each picture before you press Merge." },
      { q: "Will the quality drop?", a: "Not when the pictures are about the same size. Very different sizes are brought to the median size, which can soften the ones that grow." },
      { q: "Should I use this or a collage?", a: "Use this for a plain single image. A collage maker is better when you want ready layouts, rounded corners or a background colour." },
      { q: "Do my pictures leave my device?", a: "No. They are combined in your browser." },
    ],
  },

  // 5 ── EXIF
  "fotograftan-konum-bilgisi-silme-exif": {
    title: "Remove Location Data from Photos Before You Share",
    description:
      "Phone photos can quietly carry GPS coordinates, the device name and a timestamp. See when that matters, how to check a picture and how to strip it.",
    excerpt:
      "Start with the risk, not the jargon: when a photo gives away more than you meant, and the quickest way to share a clean copy.",
    blocks: [
      { t: "lead", x: "Every phone picture can include a hidden label called EXIF data. Depending on your settings, it can name the exact place the photo was taken, the phone model and the time. That is harmless for family albums and risky in a few specific situations." },
      { t: "h2", x: "When it actually matters" },
      { t: "ul", items: [
        "Selling something from home. A picture taken in your living room can point to your address.",
        "Sending a photo to someone you do not know well, by email or in a chat that sends the original file.",
        "Posting pictures of children, a workplace or a regular routine.",
        "Sharing evidence or documents where the time and device are not meant to be public.",
      ] },
      { t: "h2", x: "Isn’t it removed automatically?" },
      { t: "p", x: "Some social platforms strip it when you post, but many other routes do not, for example email attachments and some messaging or file-sharing options. If you are not sure how a particular route behaves, remove it yourself before sending." },
      { t: "h2", x: "Check first, then clean" },
      { t: "steps", items: [
        { title: "Add the photo", x: "Drop the picture you plan to share onto the tool." },
        { title: "Read what it finds", x: "Before anything is removed, you see whether the picture holds location, device or time details." },
        { title: "Press “Remove the data”", x: "A clean copy downloads. For JPG and PNG the picture itself is not touched, so quality is unchanged." },
      ] },
      { t: "cta", title: "Remove EXIF & Location Data", x: "Clear the location, device and time details from a photo before you share it. Everything happens on your device.", btn: "Open the tool", tool: "/tools/exif-silme" },
      { t: "h2", x: "Make it a habit: switch it off at the source" },
      { t: "p", x: "Phones let you deny the camera access to location, so new pictures are not tagged at all. The setting lives in the privacy or app permissions area and is named a bit differently on each system." },
      { t: "h2", x: "Want to look without cleaning?" },
      { t: "p", x: "The companion tool, “EXIF Viewer”, only shows what a photo contains and changes nothing. It is a good way to check a picture someone sent you." },
      { t: "tip", x: "Cleaning affects only the copy you send. The original on your phone keeps its details, which can still help when you search or organise albums." },
    ],
    faq: [
      { q: "What is EXIF data?", a: "A block of hidden details stored in a photo file: date and time, device, camera settings and sometimes GPS coordinates." },
      { q: "Does removing it reduce quality?", a: "Not for JPG and PNG. The picture data is left alone." },
      { q: "Do screenshots have a location?", a: "Usually not, but the tool can show you what a given file holds." },
      { q: "Does the original photo change?", a: "No. You download a cleaned copy and the original stays as it was." },
      { q: "Is my photo uploaded?", a: "No. The work happens in your browser." },
    ],
  },

  // 6 ── DPI
  "baski-icin-fotograf-cozunurlugu-dpi": {
    title: "300 DPI Explained: Pixels Needed to Print a Photo",
    description:
      "DPI is only a label; print quality comes from pixels. The simple formula, pixel counts for 10×15, 13×18 and A4, and how to check a photo first.",
    excerpt:
      "The one formula that settles every “is it 300 DPI?” conversation, with the numbers for common print sizes.",
    blocks: [
      { t: "lead", x: "A print shop says the file must be 300 DPI. You search for a way to change the DPI and find that it does not make the photo any sharper. That is because print quality is decided by the number of pixels, and DPI just describes how tightly they are packed." },
      { t: "h2", x: "The only formula you need" },
      { t: "p", x: "Pixels needed = print size in inches × DPI. A 4 × 6 inch print at 300 DPI needs 1,200 × 1,800 pixels. If you start from centimetres, divide by 2.54 first." },
      { t: "h2", x: "Pixel counts at 300 DPI for common sizes" },
      { t: "ul", items: [
        "10 × 15 cm: about 1,181 × 1,772 pixels.",
        "13 × 18 cm: about 1,535 × 2,126 pixels.",
        "A4 (21 × 29.7 cm): about 2,480 × 3,508 pixels.",
      ] },
      { t: "p", x: "A 4,000 × 3,000 pixel phone photo covers roughly 34 × 25 cm at 300 DPI, so a modern phone photo is fine for A4. Problems usually come from copies that went through a messaging app, or small pictures saved from a website." },
      { t: "h2", x: "A rough quality guide" },
      { t: "ul", items: [
        "300 DPI or more: very sharp.",
        "About 200 DPI: good.",
        "About 150 DPI: acceptable, a little soft up close.",
        "Lower: visibly soft. Big posters seen from far away are the exception.",
      ] },
      { t: "h2", x: "Check a photo before you pay for printing" },
      { t: "steps", items: [
        { title: "Add the photo", x: "Drop the file onto “Print Quality Check”." },
        { title: "Read the table", x: "It rates each size from 10×15 up to 30×40 as sharp, good, fair or soft, and lists the pixel size, DPI and colour mode." },
        { title: "Save the report", x: "Use “Download report (.txt)” to keep it or send it to the print shop." },
      ] },
      { t: "cta", title: "Print Quality Check", x: "See which print sizes your photo can handle, based on its real pixel count. The check runs on your device.", btn: "Open the tool", tool: "/tools/resim-baski-kalitesi-kontrol" },
      { t: "h2", x: "Do I need to change the DPI value?" },
      { t: "p", x: "Only if the print shop literally asks for it. Changing the number rewrites a label inside the file without adding detail; a separate tool exists for that. The photo itself either has enough pixels or it does not." },
      { t: "h2", x: "RGB versus CMYK" },
      { t: "p", x: "Screens use RGB. Professional presses often work in CMYK, so colours can shift slightly on paper, especially very bright ones. If colour accuracy matters, ask the print shop which they prefer." },
      { t: "tip", x: "If there are not enough pixels, enlarging the picture will not create detail. Look for the original, larger file instead, for example the real photo on the phone rather than a copy from a chat." },
    ],
    faq: [
      { q: "What does 300 DPI mean?", a: "300 dots per inch: how many pixels are packed into each inch of paper when printed. It matters together with the pixel count." },
      { q: "Does changing the DPI improve quality?", a: "No. It changes a label, not the pixels. Quality depends on how many real pixels the photo has." },
      { q: "How many pixels do I need for A4?", a: "About 2,480 × 3,508 pixels at 300 DPI." },
      { q: "Can I enlarge a small photo to print it?", a: "Enlarging makes the file bigger but does not add detail, so very small photos will still print soft." },
      { q: "Is the photo uploaded for checking?", a: "No. The check happens in your browser." },
    ],
  },

  // 7 ── Büyütme
  "kucuk-fotografi-buyutme-bulanik-olmasin": {
    title: "Can You Enlarge a Small Photo Without Blur?",
    description:
      "No tool can restore detail that was never captured. What enlarging does, when it still helps, how to enlarge 2×, 3× or 4×, and what to try first.",
    excerpt:
      "A straight answer to the “enlarge without losing quality” question, a few cases where upscaling is worth it, and the options to try before you enlarge.",
    blocks: [
      { t: "lead", x: "Short answer: you can make a picture bigger, but you cannot make it more detailed. Anyone promising otherwise is guessing at pixels. Here is what to expect and how to get the best out of it." },
      { t: "h2", x: "What enlarging really does" },
      { t: "p", x: "A photo is a grid of pixels. Doubling its size means the computer must invent the extra pixels in between, using their neighbours as a guide. The result is a bigger picture with the same level of detail, which looks soft when you view it close." },
      { t: "h2", x: "Three cases where it is still worth doing" },
      { t: "ul", items: [
        "A form needs a minimum pixel size and fine detail does not matter.",
        "You want a small logo or icon a bit larger on screen.",
        "You want edges kept crisp instead of smeared; a good scaling filter does better than a browser’s default stretching.",
      ] },
      { t: "h2", x: "Do it in three steps" },
      { t: "steps", items: [
        { title: "Add the photo", x: "Drop the small picture in." },
        { title: "Choose “Enlarge by”", x: "2×, 3× or 4×. Neither side may go past 12,000 pixels, and the new size is shown under the menu." },
        { title: "Press Enlarge", x: "The enlarged copy downloads. Your original is untouched." },
      ] },
      { t: "cta", title: "Enlarge Image", x: "Make a small photo 2, 3 or 4 times larger with sharp edges. It is not AI and does not add missing detail. It runs on your device.", btn: "Open the tool", tool: "/tools/resim-buyutme" },
      { t: "h2", x: "Try these before you enlarge" },
      { t: "ul", items: [
        "Find the original. A copy that came through a messaging app has usually been shrunk; the real file on the phone is far bigger.",
        "Ask the sender, or download the picture again from its source, because a larger version may exist.",
        "For printing, first see how big the photo can go with the “Print Quality Check” tool.",
        "If it is for a form that wants an exact pixel size, resizing may be all you need.",
      ] },
      { t: "tip", x: "Enlarge last. Do your cropping, rotating and other edits first; editing an already enlarged picture loses a little more quality each time." },
    ],
    faq: [
      { q: "Can I enlarge a photo without losing quality?", a: "You can enlarge it, but no tool can add detail that was never captured. Expect a larger, slightly soft picture." },
      { q: "Is this AI upscaling?", a: "No. It uses a scaling filter that keeps edges sharp and does not invent detail." },
      { q: "How large can I go?", a: "2×, 3× or 4×, as long as neither side passes 12,000 pixels." },
      { q: "Will it change my original file?", a: "No. You download a new, enlarged copy." },
      { q: "Is my photo uploaded?", a: "No. It is enlarged in your browser." },
    ],
  },
};
