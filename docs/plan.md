# موسوعة الأربعين · Feature plan

The first release is a focused Arabic reader and reference library for iPhone, Android and the web. Its four core features are **reading, search, bookmarks and sharing**.

## First-release scope

Readers can work through a book in order, look up a passage, verify its source and share it. A quick lookup should always leave their ongoing reading place intact.

The new reader uses the manually imported books. The old Flutter sample data stays out of it. The app and its website deliver their own content updates. A new book or a correction can reach installed apps without a store release. The editorial application remains entirely separate.

Daily reading plans and reminders, memorization drills and custom collections are outside this release. The reader needs no notification permission.

## Reading and navigation

Three tabs give direct access to **المكتبة**, **البحث** and **المحفوظات**. A reader can open a book or an individual hadith from any tab or from a shared link.

### المكتبة · Choose a book or resume reading

- On phones, offer **متابعة القراءة** above the books with the last book, hadith number and opening words. On the two-column website, open directly to the saved place and highlight the open book in the sidebar. Keep the list in place when switching books.
- Show the title, author and actual number of entries in the list. Show topics in the filter and the book’s contents. A book can appear under several topics. Filtering by تزكية should find a book also listed under أخلاق.
- Each book has a contents list with the author and topics, and a way to start at the beginning or resume. Group entries under shared chapter headings. Where a title is missing or only says “الحديث الأول”, show the opening words of the matn beside the number.

### القراءة · Read a book or one hadith

- Opening a book starts continuous reading. Resume at the saved passage, start from the beginning or jump by chapter or printed number. Tap a hadith number to focus on that entry.
- Search results, bookmarks and direct hadith links open a single passage with previous and next controls. Browsing nearby entries leaves the saved place unchanged. Choose **القراءة من هنا** to continue through the book and start saving progress from that passage.
- Keep the matn prominent, with the sanad easy to distinguish and the takhreej, book and page beside the text. Offer a reading preference to collapse long chains of narration. Keep the full text available in one tap.
- Show identical headings only once. Skip missing fields and editorial placeholders such as `EMPTY` everywhere, including copied text and search. Preserve the original wording and diacritics. Never infer a hadith grading from its citation.
- Keep the edition’s numbering. In **الأربعون حديثا في الأخلاق**, next after ٣٠ is ٣٢. In **الأربعون في السيرة النبوية**, the reader continues to ٤٣. Base progress on the entries present.
- Offer text sizing, comfortable line spacing, system, light and dark themes, and screen reader labels. Long passages must remain fully readable at large text sizes.

### البحث · Find a passage

- Search the whole library or the current book. Match book and author names, headings, sanad, matn and takhreej. Accept Arabic and Western digits for number lookup.
- Ignore harakat, tatweel and common alif variants while matching. Highlight the match in the original Arabic. Show a short excerpt, book title and hadith number for each result.
- Back from a result restores the query, filters and scroll position. Back from a bookmark restores the saved list.

### المحفوظات · Save passages

- Save or remove a hadith in one tap. Browse saved passages together or filter them by book. Show enough of the opening text to recognize each one.
- Separately remember the last reading position in each book. Save these positions, bookmarks and preferences on the device without requiring an account. Keep them through corrections and catalog updates.

### المشاركة والمصادر · Share and check the source

- Copy or share the full hadith with its citation, book, author, number, page and a permanent link. Offer a link alone too. A shared link opens the exact hadith in the installed app or on the web.
- Keep **مصدر الحديث** inside the reader. Show the book, author, printed number, page and any available takhreej. Omit external book and PDF links.

### الإبلاغ عن خطأ · Report a correction

- In the hadith’s **⋯** menu, offer **الإبلاغ عن خطأ**. Let the reader select a problem with the matn, sanad, takhreej or diacritics, or choose **أخرى**. A note is optional.
- **إرسال بالبريد الإلكتروني** opens a draft to `easybooksdev@gmail.com` with the category, book, number, page, library revision, permanent link and note. The revision identifies the text on screen even if an update has arrived. The reader decides whether to send it. If no mail app is available, let them copy the address and report.
- The team checks the source and publishes any correction through the usual app content update. For general app problems, Support also links to public GitHub Issues with a reminder to keep personal information private. Include About, privacy and terms.

### Offline reading and corrections

The phone app includes the initial library. Reading, search, bookmarks and copying work from the first launch in airplane mode. Online, the app checks for changes in the background once per session. A failed download leaves the current library usable. Applying a correction should never move the passage under the reader’s finger.

## A reading session to test

1. Read **الأربعون حديثًا في طلب العلم وفضله** to hadith ١٠ and close the book.
2. Search the library for **طلب العلم**. Open hadith ١ in that same book, bookmark it and share its link.
3. Return to the results. Open **متابعة القراءة** from the library. It should resume at ١٠. The bookmark and the shared link should both open ١.
4. Open that bookmark and choose **القراءة من هنا**. Continue to ٢. Close and reopen the app offline. The book should resume at ٢ and the bookmark should still open ١.

## Sharing format

Start with attributed text and permanent links. Image cards remain an option for a later release, especially once the design can handle long texts without clipping the passage or its citation.
